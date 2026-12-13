import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';

import type { PoolClient } from 'pg';

import { DatabaseService } from '../database/database.service';

import type { Usuario } from '../usuarios/usuarios.service';

import { CrearReservaDto } from './dto/crear-reserva.dto';

import {
  BuscarReservasDto,
  EstadoReserva,
} from './dto/buscar-reservas.dto';

import { ActualizarEstadoReservaDto } from './dto/actualizar-estado-reserva.dto';

@Injectable()
export class ReservasService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // ==========================================
  // VALIDAR IDENTIFICADORES BIGINT
  // ==========================================

  private validarId(id: string): void {
    if (
      typeof id !== 'string' ||
      !/^[1-9][0-9]{0,18}$/.test(id) ||
      BigInt(id) > 9223372036854775807n
    ) {
      throw new BadRequestException(
        'Identificador no valido',
      );
    }
  }

  // ==========================================
  // VALIDAR USUARIO Y ROL ACTUAL
  // ==========================================

  private async validarUsuario(
    client: PoolClient,
    usuario: Usuario,
    rol: string,
  ): Promise<void> {
    this.validarId(usuario.id_usuario);

    const resultado = await client.query(
      `
      SELECT id_usuario
      FROM usuarios
      WHERE id_usuario = $1
        AND activo = TRUE
        AND rol = $2
      `,
      [usuario.id_usuario, rol],
    );

    if (resultado.rowCount !== 1) {
      throw new ForbiddenException(
        'Usuario sin permisos para esta operacion',
      );
    }
  }

  // ==========================================
  // CONSULTA BASE DE RESERVAS
  // ==========================================

  private readonly camposReserva = `
    r.id_reserva,
    r.id_usuario,
    r.id_disponibilidad,
    r.cantidad_personas,
    r.precio_unitario,
    r.monto_total,
    r.estado,
    r.observaciones,
    r.fecha_reserva,
    r.fecha_actualizacion,
    u.nombres,
    u.apellidos,
    e.id_experiencia,
    e.titulo AS experiencia,
    p.id_prestador,
    p.nombre_comercial AS prestador,
    TO_CHAR(d.fecha, 'YYYY-MM-DD') AS fecha_experiencia,
    TO_CHAR(d.hora_inicio, 'HH24:MI') AS hora_inicio,
    TO_CHAR(d.hora_fin, 'HH24:MI') AS hora_fin
  `;

  private readonly relacionesReserva = `
    FROM reservas r
    INNER JOIN usuarios u
      ON r.id_usuario = u.id_usuario
    INNER JOIN disponibilidad d
      ON r.id_disponibilidad = d.id_disponibilidad
    INNER JOIN experiencias e
      ON d.id_experiencia = e.id_experiencia
    INNER JOIN prestadores p
      ON e.id_prestador = p.id_prestador
  `;

  // ==========================================
  // REGISTRAR NUEVA RESERVA
  // ==========================================

  async create(
    usuario: Usuario,
    dto: CrearReservaDto,
  ) {
    this.validarId(dto.id_disponibilidad);

    return this.databaseService.transaction(
      async (client) => {
        await this.validarUsuario(
          client,
          usuario,
          'visitante',
        );

        // Bloquear el horario para evitar sobreventa.

        const horario = await client.query(
          `
          SELECT
            id_disponibilidad,
            id_experiencia,
            cupos_disponibles
          FROM disponibilidad
          WHERE id_disponibilidad = $1
          FOR UPDATE
          `,
          [dto.id_disponibilidad],
        );

        if (horario.rowCount !== 1) {
          throw new NotFoundException(
            'Disponibilidad no encontrada',
          );
        }

        // Consultar precio y condiciones actuales.

        const resultado = await client.query(
          `
          SELECT
            d.id_disponibilidad,
            d.cupos_disponibles,
            e.precio,
            e.titulo,
            (
              d.fecha + d.hora_inicio >
              clock_timestamp() AT TIME ZONE 'America/Lima'
            ) AS horario_futuro
          FROM disponibilidad d
          INNER JOIN experiencias e
            ON d.id_experiencia = e.id_experiencia
          INNER JOIN prestadores p
            ON e.id_prestador = p.id_prestador
          WHERE d.id_disponibilidad = $1
            AND d.activo = TRUE
            AND e.activo = TRUE
            AND p.estado = 'aprobado'
          FOR SHARE OF e, p
          `,
          [dto.id_disponibilidad],
        );

        if (resultado.rowCount !== 1) {
          throw new ConflictException(
            'La experiencia o disponibilidad no esta activa',
          );
        }

        const disponibilidad = resultado.rows[0];

        if (!disponibilidad.horario_futuro) {
          throw new ConflictException(
            'El horario seleccionado ya no esta disponible',
          );
        }

        if (
          dto.cantidad_personas >
          disponibilidad.cupos_disponibles
        ) {
          throw new ConflictException(
            'No existen suficientes cupos disponibles',
          );
        }

        // Registrar reserva con el precio de PostgreSQL.

        const reserva = await client.query(
          `
          INSERT INTO reservas (
            id_usuario,
            id_disponibilidad,
            cantidad_personas,
            precio_unitario,
            estado,
            observaciones
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            'pendiente',
            $5
          )
          RETURNING *
          `,
          [
            usuario.id_usuario,
            dto.id_disponibilidad,
            dto.cantidad_personas,
            disponibilidad.precio,
            dto.observaciones ?? null,
          ],
        );

        // Descontar cupos dentro de la transaccion.

        const cupos = await client.query(
          `
          UPDATE disponibilidad
          SET cupos_disponibles =
            cupos_disponibles - $2::integer
          WHERE id_disponibilidad = $1
            AND cupos_disponibles >= $2::integer
            AND activo = TRUE
            AND fecha + hora_inicio >
              clock_timestamp() AT TIME ZONE 'America/Lima'
          RETURNING
            id_disponibilidad,
            cupos_totales,
            cupos_disponibles
          `,
          [
            dto.id_disponibilidad,
            dto.cantidad_personas,
          ],
        );

        if (cupos.rowCount !== 1) {
          throw new ConflictException(
            'No fue posible actualizar la disponibilidad',
          );
        }

        return {
          mensaje: 'Reserva registrada correctamente',
          reserva: reserva.rows[0],
          disponibilidad: cupos.rows[0],
        };
      },
    );
  }

  // ==========================================
  // CONSULTAR RESERVAS CON FILTROS
  // ==========================================

  async findAll(
    usuario: Usuario,
    dto: BuscarReservasDto,
  ) {
    const pagina = dto.pagina ?? 1;
    const limite = dto.limite ?? 20;
    const offset = (pagina - 1) * limite;

    const condiciones: string[] = [];
    const parametros: unknown[] = [];

    const agregarCondicion = (
      campo: string,
      operador: string,
      valor: unknown,
    ) => {
      parametros.push(valor);

      condiciones.push(
        `${campo} ${operador} $${parametros.length}`,
      );
    };

    // Restringir consultas segun el rol.

    switch (usuario.rol) {
      case 'visitante':
        agregarCondicion(
          'r.id_usuario',
          '=',
          usuario.id_usuario,
        );
        break;

      case 'prestador':
        agregarCondicion(
          'p.id_usuario',
          '=',
          usuario.id_usuario,
        );

        condiciones.push(
          "p.estado = 'aprobado'",
        );
        break;

      case 'administrador':
        break;

      default:
        throw new ForbiddenException(
          'Rol no autorizado',
        );
    }

    // Aplicar filtros opcionales.

    if (dto.estado) {
      agregarCondicion(
        'r.estado',
        '=',
        dto.estado,
      );
    }

    if (dto.id_experiencia) {
      this.validarId(dto.id_experiencia);

      agregarCondicion(
        'e.id_experiencia',
        '=',
        dto.id_experiencia,
      );
    }

    if (dto.id_disponibilidad) {
      this.validarId(dto.id_disponibilidad);

      agregarCondicion(
        'd.id_disponibilidad',
        '=',
        dto.id_disponibilidad,
      );
    }

    if (
      dto.fecha_desde &&
      dto.fecha_hasta &&
      dto.fecha_desde > dto.fecha_hasta
    ) {
      throw new BadRequestException(
        'El intervalo de fechas no es valido',
      );
    }

    if (dto.fecha_desde) {
      agregarCondicion(
        'd.fecha',
        '>=',
        dto.fecha_desde,
      );
    }

    if (dto.fecha_hasta) {
      agregarCondicion(
        'd.fecha',
        '<=',
        dto.fecha_hasta,
      );
    }

    const where = condiciones.length
      ? `WHERE ${condiciones.join(' AND ')}`
      : '';

    const conteo = await this.databaseService.query(
      `
      SELECT COUNT(*) AS total
      ${this.relacionesReserva}
      ${where}
      `,
      parametros,
    );

    const total = Number(conteo.rows[0].total);

    const parametrosListado = [
      ...parametros,
      limite,
      offset,
    ];

    const resultado =
      await this.databaseService.query(
        `
        SELECT ${this.camposReserva}
        ${this.relacionesReserva}
        ${where}
        ORDER BY r.fecha_reserva DESC,
                 r.id_reserva DESC
        LIMIT $${parametros.length + 1}
        OFFSET $${parametros.length + 2}
        `,
        parametrosListado,
      );

    return {
      total,
      pagina,
      limite,
      total_paginas: Math.ceil(total / limite),
      reservas: resultado.rows,
    };
  }

  // ==========================================
  // CONSULTAR DETALLE DE RESERVA
  // ==========================================

  async findOne(
    id: string,
    usuario: Usuario,
  ) {
    this.validarId(id);

    const parametros: unknown[] = [id];

    let condicion = '';

    switch (usuario.rol) {
      case 'visitante':
        parametros.push(usuario.id_usuario);
        condicion = 'AND r.id_usuario = $2';
        break;

      case 'prestador':
        parametros.push(usuario.id_usuario);

        condicion = `
          AND p.id_usuario = $2
          AND p.estado = 'aprobado'
        `;
        break;

      case 'administrador':
        break;

      default:
        throw new ForbiddenException(
          'Rol no autorizado',
        );
    }

    const resultado =
      await this.databaseService.query(
        `
        SELECT ${this.camposReserva}
        ${this.relacionesReserva}
        WHERE r.id_reserva = $1
        ${condicion}
        `,
        parametros,
      );

    if (resultado.rowCount !== 1) {
      throw new NotFoundException(
        'Reserva no encontrada',
      );
    }

    return resultado.rows[0];
  }

  // ==========================================
  // BLOQUEAR RESERVA Y DISPONIBILIDAD
  // ==========================================

  private async bloquearReserva(
    client: PoolClient,
    id: string,
    usuario: Usuario,
  ) {
    this.validarId(id);

    const parametros: unknown[] = [
      id,
      usuario.id_usuario,
    ];

    let condicion: string;

    if (usuario.rol === 'visitante') {
      condicion = 'AND r.id_usuario = $2';
    } else if (usuario.rol === 'prestador') {
      condicion = `
        AND p.id_usuario = $2
        AND p.estado = 'aprobado'
      `;
    } else {
      throw new ForbiddenException(
        'Operacion no autorizada',
      );
    }

    // Identificar el horario de la reserva.

    const referencia = await client.query(
      `
      SELECT r.id_disponibilidad
      ${this.relacionesReserva}
      WHERE r.id_reserva = $1
      ${condicion}
      `,
      parametros,
    );

    if (referencia.rowCount !== 1) {
      throw new NotFoundException(
        'Reserva propia no encontrada',
      );
    }

    // Mantener el orden de bloqueo:
    // primero disponibilidad, luego reserva.

    await client.query(
      `
      SELECT id_disponibilidad
      FROM disponibilidad
      WHERE id_disponibilidad = $1
      FOR UPDATE
      `,
      [referencia.rows[0].id_disponibilidad],
    );

    const resultado = await client.query(
      `
      SELECT
        r.*,
        d.activo AS horario_activo,
        e.activo AS experiencia_activa,
        p.estado AS estado_prestador,
        (
          d.fecha + d.hora_inicio >
          clock_timestamp() AT TIME ZONE 'America/Lima'
        ) AS horario_futuro,
        (
          d.fecha + d.hora_fin <=
          clock_timestamp() AT TIME ZONE 'America/Lima'
        ) AS horario_finalizado
      ${this.relacionesReserva}
      WHERE r.id_reserva = $1
      ${condicion}
      FOR UPDATE OF r
      `,
      parametros,
    );

    if (resultado.rowCount !== 1) {
      throw new NotFoundException(
        'Reserva propia no encontrada',
      );
    }

    return resultado.rows[0];
  }

  // ==========================================
  // RESTITUIR CUPOS
  // ==========================================

  private async restituirCupos(
    client: PoolClient,
    idDisponibilidad: string,
    cantidadPersonas: number,
  ) {
    const resultado = await client.query(
      `
      UPDATE disponibilidad
      SET cupos_disponibles =
        cupos_disponibles + $2::integer
      WHERE id_disponibilidad = $1
        AND cupos_disponibles + $2::integer
          <= cupos_totales
      RETURNING
        id_disponibilidad,
        cupos_totales,
        cupos_disponibles
      `,
      [
        idDisponibilidad,
        cantidadPersonas,
      ],
    );

    if (resultado.rowCount !== 1) {
      throw new ConflictException(
        'No fue posible restituir los cupos',
      );
    }

    return resultado.rows[0];
  }

  // ==========================================
  // CANCELAR RESERVA DEL VISITANTE
  // ==========================================

  async cancelar(
    id: string,
    usuario: Usuario,
  ) {
    return this.databaseService.transaction(
      async (client) => {
        await this.validarUsuario(
          client,
          usuario,
          'visitante',
        );

        const reserva = await this.bloquearReserva(
          client,
          id,
          usuario,
        );

        if (
          !['pendiente', 'confirmada'].includes(
            reserva.estado,
          )
        ) {
          throw new ConflictException(
            'La reserva no puede cancelarse en su estado actual',
          );
        }

        if (!reserva.horario_futuro) {
          throw new ConflictException(
            'No se puede cancelar una experiencia que ya inicio',
          );
        }

        const resultado = await client.query(
          `
          UPDATE reservas
          SET estado = 'cancelada'
          WHERE id_reserva = $1
          RETURNING *
          `,
          [id],
        );

        const disponibilidad =
          await this.restituirCupos(
            client,
            reserva.id_disponibilidad,
            reserva.cantidad_personas,
          );

        return {
          mensaje: 'Reserva cancelada correctamente',
          reserva: resultado.rows[0],
          disponibilidad,
        };
      },
    );
  }

  // ==========================================
  // GESTIONAR ESTADOS COMO PRESTADOR
  // ==========================================

  async actualizarEstado(
    id: string,
    usuario: Usuario,
    dto: ActualizarEstadoReservaDto,
  ) {
    return this.databaseService.transaction(
      async (client) => {
        await this.validarUsuario(
          client,
          usuario,
          'prestador',
        );

        const reserva = await this.bloquearReserva(
          client,
          id,
          usuario,
        );

        const estadoActual =
          reserva.estado as EstadoReserva;

        const nuevoEstado = dto.estado;

        const transiciones: Record<
          EstadoReserva,
          EstadoReserva[]
        > = {
          pendiente: [
            'confirmada',
            'rechazada',
          ],
          confirmada: [
            'completada',
          ],
          rechazada: [],
          cancelada: [],
          completada: [],
        };

        if (
          !transiciones[estadoActual].includes(
            nuevoEstado,
          )
        ) {
          throw new ConflictException(
            'Transicion de estado no permitida',
          );
        }

        if (nuevoEstado === 'confirmada') {
          if (
            !reserva.horario_futuro ||
            !reserva.horario_activo ||
            !reserva.experiencia_activa ||
            reserva.estado_prestador !== 'aprobado'
          ) {
            throw new ConflictException(
              'La experiencia ya no puede confirmarse',
            );
          }
        }

        if (
          nuevoEstado === 'completada' &&
          !reserva.horario_finalizado
        ) {
          throw new ConflictException(
            'La experiencia todavia no ha finalizado',
          );
        }

        const resultado = await client.query(
          `
          UPDATE reservas
          SET estado = $2
          WHERE id_reserva = $1
          RETURNING *
          `,
          [id, nuevoEstado],
        );

        let disponibilidad: unknown = null;

        // Solo el rechazo devuelve cupos.
        // Confirmar no vuelve a descontarlos.

        if (nuevoEstado === 'rechazada') {
          disponibilidad =
            await this.restituirCupos(
              client,
              reserva.id_disponibilidad,
              reserva.cantidad_personas,
            );
        }

        return {
          mensaje: 'Estado de reserva actualizado correctamente',
          reserva: resultado.rows[0],
          disponibilidad,
        };
      },
    );
  }
}