
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

import { CrearDisponibilidadDto } from './dto/crear-disponibilidad.dto';
import { ActualizarDisponibilidadDto } from './dto/actualizar-disponibilidad.dto';
import { BuscarDisponibilidadDto } from './dto/buscar-disponibilidad.dto';
import { EstadoDisponibilidadDto } from './dto/estado-disponibilidad.dto';

@Injectable()
export class DisponibilidadService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // Validar identificadores BIGINT.
  private validarId(id: string): void {
    if (
      !/^[1-9]\d{0,18}$/.test(id) ||
      BigInt(id) > BigInt('9223372036854775807')
    ) {
      throw new BadRequestException(
        'El identificador no es valido',
      );
    }
  }

  // Validar fecha y horas en la zona horaria de Peru.
  private validarHorario(
    fecha: string,
    horaInicio: string,
    horaFin: string,
  ): void {
    if (horaFin <= horaInicio) {
      throw new BadRequestException(
        'La hora de fin debe ser posterior a la hora de inicio',
      );
    }

    const inicio = new Date(
      `${fecha}T${horaInicio}:00-05:00`,
    );

    if (
      !Number.isFinite(inicio.getTime()) ||
      inicio.getTime() <= Date.now()
    ) {
      throw new BadRequestException(
        'La fecha y hora de inicio deben ser futuras',
      );
    }
  }

  // Manejar restricciones de PostgreSQL.
  private manejarError(error: unknown): never {
    const codigo = (
      error as { code?: string }
    )?.code;

    if (codigo === '23505') {
      throw new ConflictException(
        'Ya existe un horario para esta experiencia en la fecha y hora indicadas',
      );
    }

    if (codigo === '23514') {
      throw new BadRequestException(
        'Los datos incumplen las restricciones de disponibilidad',
      );
    }

    throw error;
  }

  // Consultar disponibilidad publica.
  async findAll(
    idExperiencia: string,
    dto: BuscarDisponibilidadDto,
  ) {
    this.validarId(idExperiencia);

    if (
      dto.fecha_desde &&
      dto.fecha_hasta &&
      dto.fecha_desde > dto.fecha_hasta
    ) {
      throw new BadRequestException(
        'La fecha desde no puede superar a la fecha hasta',
      );
    }

    const experiencia =
      await this.databaseService.query(
        `
        SELECT
          e.id_experiencia,
          e.titulo,
          e.precio,
          e.duracion_minutos
        FROM experiencias e
        INNER JOIN prestadores p
          ON e.id_prestador = p.id_prestador
        WHERE e.id_experiencia = $1
          AND e.activo = TRUE
          AND p.estado = 'aprobado'
        `,
        [idExperiencia],
      );

    if (experiencia.rows.length === 0) {
      throw new NotFoundException(
        'Experiencia turistica no encontrada',
      );
    }

    const condiciones: string[] = [
      'd.id_experiencia = $1',
      'd.activo = TRUE',
      'e.activo = TRUE',
      "p.estado = 'aprobado'",
      'd.cupos_disponibles > 0',
      `(d.fecha + d.hora_inicio) >
       (CURRENT_TIMESTAMP AT TIME ZONE 'America/Lima')`,
    ];

    const parametros: unknown[] = [
      idExperiencia,
    ];

    if (dto.fecha) {
      parametros.push(dto.fecha);

      condiciones.push(
        `d.fecha = $${parametros.length}::date`,
      );
    }

    if (dto.fecha_desde) {
      parametros.push(dto.fecha_desde);

      condiciones.push(
        `d.fecha >= $${parametros.length}::date`,
      );
    }

    if (dto.fecha_hasta) {
      parametros.push(dto.fecha_hasta);

      condiciones.push(
        `d.fecha <= $${parametros.length}::date`,
      );
    }

    if (dto.personas != null) {
      parametros.push(dto.personas);

      condiciones.push(
        `d.cupos_disponibles >= $${parametros.length}`,
      );
    }

    const resultado =
      await this.databaseService.query(
        `
        SELECT
          d.id_disponibilidad,
          d.id_experiencia,
          TO_CHAR(d.fecha, 'YYYY-MM-DD') AS fecha,
          TO_CHAR(d.hora_inicio, 'HH24:MI') AS hora_inicio,
          TO_CHAR(d.hora_fin, 'HH24:MI') AS hora_fin,
          d.cupos_totales,
          d.cupos_disponibles,
          d.activo
        FROM disponibilidad d
        INNER JOIN experiencias e
          ON d.id_experiencia = e.id_experiencia
        INNER JOIN prestadores p
          ON e.id_prestador = p.id_prestador
        WHERE ${condiciones.join(' AND ')}
        ORDER BY d.fecha, d.hora_inicio
        `,
        parametros,
      );

    return {
      experiencia: experiencia.rows[0],
      zona_horaria: 'America/Lima',
      total: resultado.rows.length,
      disponibilidad: resultado.rows,
    };
  }

  // Consultar todos los horarios de una experiencia propia.
  async findAllGestion(
    idExperiencia: string,
    idUsuario: string,
  ) {
    this.validarId(idExperiencia);
    this.validarId(idUsuario);

    const experiencia = await this.databaseService.query(
      `
      SELECT
        e.id_experiencia,
        e.titulo,
        e.precio,
        e.duracion_minutos,
        e.activo,
        p.nombre_comercial
      FROM experiencias e
      INNER JOIN prestadores p
        ON e.id_prestador = p.id_prestador
      INNER JOIN usuarios u
        ON p.id_usuario = u.id_usuario
      WHERE e.id_experiencia = $1
        AND p.id_usuario = $2
        AND p.estado = 'aprobado'
        AND u.activo = TRUE
        AND u.rol = 'prestador'
      `,
      [idExperiencia, idUsuario],
    );

    if (experiencia.rows.length === 0) {
      throw new NotFoundException(
        'Experiencia propia no encontrada',
      );
    }

    const resultado = await this.databaseService.query(
      `
      SELECT
        d.id_disponibilidad,
        d.id_experiencia,
        TO_CHAR(d.fecha, 'YYYY-MM-DD') AS fecha,
        TO_CHAR(d.hora_inicio, 'HH24:MI') AS hora_inicio,
        TO_CHAR(d.hora_fin, 'HH24:MI') AS hora_fin,
        d.cupos_totales,
        d.cupos_disponibles,
        d.cupos_totales - d.cupos_disponibles
          AS cupos_comprometidos,
        d.activo,
        e.activo AS experiencia_activa,
        EXISTS (
          SELECT 1
          FROM reservas r
          WHERE r.id_disponibilidad = d.id_disponibilidad
        ) AS tiene_reservas,
        (
          (d.fecha + d.hora_inicio) <=
          (CURRENT_TIMESTAMP AT TIME ZONE 'America/Lima')
        ) AS vencido,
        (
          d.activo = TRUE
          AND e.activo = TRUE
          AND d.cupos_disponibles > 0
          AND (d.fecha + d.hora_inicio) >
            (CURRENT_TIMESTAMP AT TIME ZONE 'America/Lima')
        ) AS reservable
      FROM disponibilidad d
      INNER JOIN experiencias e
        ON d.id_experiencia = e.id_experiencia
      INNER JOIN prestadores p
        ON e.id_prestador = p.id_prestador
      INNER JOIN usuarios u
        ON p.id_usuario = u.id_usuario
      WHERE d.id_experiencia = $1
        AND p.id_usuario = $2
        AND p.estado = 'aprobado'
        AND u.activo = TRUE
        AND u.rol = 'prestador'
      ORDER BY d.fecha, d.hora_inicio
      `,
      [idExperiencia, idUsuario],
    );

    const horarios = resultado.rows;

    return {
      experiencia: experiencia.rows[0],
      zona_horaria: 'America/Lima',
      total: horarios.length,
      indicadores: {
        horarios_totales: horarios.length,
        horarios_activos: horarios.filter(
          (h) => h.activo,
        ).length,
        horarios_inactivos: horarios.filter(
          (h) => !h.activo,
        ).length,
        horarios_vencidos: horarios.filter(
          (h) => h.vencido,
        ).length,
        horarios_reservables: horarios.filter(
          (h) => h.reservable,
        ).length,
        capacidad_total: horarios.reduce(
          (total, h) => total + Number(h.cupos_totales),
          0,
        ),
        cupos_disponibles: horarios.reduce(
          (total, h) => total + Number(h.cupos_disponibles),
          0,
        ),
        cupos_comprometidos: horarios.reduce(
          (total, h) => total + Number(h.cupos_comprometidos),
          0,
        ),
        cupos_reservables: horarios.reduce(
          (total, h) =>
            total + (h.reservable ? Number(h.cupos_disponibles) : 0),
          0,
        ),
      },
      disponibilidad: horarios,
    };
  }

  // Registrar disponibilidad de una experiencia propia.
  async create(
    idExperiencia: string,
    idUsuario: string,
    dto: CrearDisponibilidadDto,
  ) {
    this.validarId(idExperiencia);
    this.validarId(idUsuario);

    this.validarHorario(
      dto.fecha,
      dto.hora_inicio,
      dto.hora_fin,
    );

    try {
      const resultado =
        await this.databaseService.query(
          `
          INSERT INTO disponibilidad (
            id_experiencia,
            fecha,
            hora_inicio,
            hora_fin,
            cupos_totales,
            cupos_disponibles,
            activo
          )
          SELECT
            e.id_experiencia,
            $3::date,
            $4::time,
            $5::time,
            $6::int,
            $6::int,
            TRUE
          FROM experiencias e
          INNER JOIN prestadores p
            ON e.id_prestador = p.id_prestador
          INNER JOIN usuarios u
            ON p.id_usuario = u.id_usuario
          WHERE e.id_experiencia = $1
            AND p.id_usuario = $2
            AND p.estado = 'aprobado'
            AND e.activo = TRUE
            AND u.activo = TRUE
            AND u.rol = 'prestador'
          RETURNING
            id_disponibilidad,
            id_experiencia,
            TO_CHAR(fecha, 'YYYY-MM-DD') AS fecha,
            TO_CHAR(hora_inicio, 'HH24:MI') AS hora_inicio,
            TO_CHAR(hora_fin, 'HH24:MI') AS hora_fin,
            cupos_totales,
            cupos_disponibles,
            activo
          `,
          [
            idExperiencia,
            idUsuario,
            dto.fecha,
            dto.hora_inicio,
            dto.hora_fin,
            dto.cupos_totales,
          ],
        );

      if (resultado.rows.length === 0) {
        throw new NotFoundException(
          'Experiencia propia activa no encontrada',
        );
      }

      return {
        mensaje: 'Disponibilidad registrada correctamente',
        disponibilidad: resultado.rows[0],
      };
    } catch (error) {
      this.manejarError(error);
    }
  }

  // Obtener un horario perteneciente al prestador.
  private async obtenerDisponibilidadPropia(
    id: string,
    idUsuario: string,
  ) {
    this.validarId(id);
    this.validarId(idUsuario);

    const resultado =
      await this.databaseService.query(
        `
        SELECT
          d.id_disponibilidad,
          d.id_experiencia,
          TO_CHAR(d.fecha, 'YYYY-MM-DD') AS fecha,
          TO_CHAR(d.hora_inicio, 'HH24:MI') AS hora_inicio,
          TO_CHAR(d.hora_fin, 'HH24:MI') AS hora_fin,
          d.cupos_totales,
          d.cupos_disponibles,
          d.activo,
          e.activo AS experiencia_activa,
          EXISTS (
            SELECT 1
            FROM reservas r
            WHERE r.id_disponibilidad = d.id_disponibilidad
          ) AS tiene_reservas
        FROM disponibilidad d
        INNER JOIN experiencias e
          ON d.id_experiencia = e.id_experiencia
        INNER JOIN prestadores p
          ON e.id_prestador = p.id_prestador
        INNER JOIN usuarios u
          ON p.id_usuario = u.id_usuario
        WHERE d.id_disponibilidad = $1
          AND p.id_usuario = $2
          AND p.estado = 'aprobado'
          AND u.activo = TRUE
          AND u.rol = 'prestador'
        `,
        [id, idUsuario],
      );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'Disponibilidad propia no encontrada',
      );
    }

    return resultado.rows[0];
  }

  // Actualizar fecha, horas o capacidad.
  async update(
    id: string,
    idUsuario: string,
    dto: ActualizarDisponibilidadDto,
  ) {
    const actual =
      await this.obtenerDisponibilidadPropia(
        id,
        idUsuario,
      );

    if (
      dto.fecha === undefined &&
      dto.hora_inicio === undefined &&
      dto.hora_fin === undefined &&
      dto.cupos_totales === undefined
    ) {
      throw new BadRequestException(
        'Debe enviar al menos un campo para actualizar',
      );
    }

    const fecha = dto.fecha ?? actual.fecha;

    const horaInicio =
      dto.hora_inicio ?? actual.hora_inicio;

    const horaFin =
      dto.hora_fin ?? actual.hora_fin;

    const cuposTotales =
      dto.cupos_totales ?? actual.cupos_totales;

    const cambiaHorario =
      fecha !== actual.fecha ||
      horaInicio !== actual.hora_inicio ||
      horaFin !== actual.hora_fin;

    if (
      cambiaHorario &&
      actual.tiene_reservas
    ) {
      throw new ConflictException(
        'No se puede modificar un horario con reservas registradas',
      );
    }

    this.validarHorario(
      fecha,
      horaInicio,
      horaFin,
    );

    const cuposComprometidos =
      actual.cupos_totales -
      actual.cupos_disponibles;

    if (cuposTotales < cuposComprometidos) {
      throw new ConflictException(
        'La capacidad no puede ser menor a los cupos comprometidos',
      );
    }

    try {
      const resultado =
        await this.databaseService.query(
          `
          UPDATE disponibilidad d
          SET
            fecha = $3::date,
            hora_inicio = $4::time,
            hora_fin = $5::time,
            cupos_totales = $6::int,
            cupos_disponibles =
              $6::int -
              (d.cupos_totales - d.cupos_disponibles)
          FROM experiencias e,
               prestadores p,
               usuarios u
          WHERE d.id_disponibilidad = $1
            AND d.id_experiencia = e.id_experiencia
            AND e.id_prestador = p.id_prestador
            AND p.id_usuario = $2
            AND u.id_usuario = p.id_usuario
            AND p.estado = 'aprobado'
            AND u.activo = TRUE
            AND u.rol = 'prestador'
            AND $6::int >=
              (d.cupos_totales - d.cupos_disponibles)
            AND d.fecha = $7::date
            AND d.hora_inicio = $8::time
            AND d.hora_fin = $9::time
            AND d.cupos_totales = $10::int
            AND (
              $11::boolean = FALSE
              OR NOT EXISTS (
                SELECT 1
                FROM reservas r
                WHERE r.id_disponibilidad =
                  d.id_disponibilidad
              )
            )
          RETURNING
            d.id_disponibilidad,
            d.id_experiencia,
            TO_CHAR(d.fecha, 'YYYY-MM-DD') AS fecha,
            TO_CHAR(d.hora_inicio, 'HH24:MI') AS hora_inicio,
            TO_CHAR(d.hora_fin, 'HH24:MI') AS hora_fin,
            d.cupos_totales,
            d.cupos_disponibles,
            d.activo
          `,
          [
            id,
            idUsuario,
            fecha,
            horaInicio,
            horaFin,
            cuposTotales,
            actual.fecha,
            actual.hora_inicio,
            actual.hora_fin,
            actual.cupos_totales,
            cambiaHorario,
          ],
        );

      if (resultado.rows.length === 0) {
        throw new ConflictException(
          'La disponibilidad cambio o ya no puede modificarse',
        );
      }

      return {
        mensaje: 'Disponibilidad actualizada correctamente',
        disponibilidad: resultado.rows[0],
      };
    } catch (error) {
      this.manejarError(error);
    }
  }

  // Activar o desactivar un horario propio.
  async actualizarEstado(
    id: string,
    idUsuario: string,
    dto: EstadoDisponibilidadDto,
  ) {
    const actual =
      await this.obtenerDisponibilidadPropia(
        id,
        idUsuario,
      );

    if (dto.activo) {
      if (!actual.experiencia_activa) {
        throw new ConflictException(
          'La experiencia turistica se encuentra inactiva',
        );
      }

      this.validarHorario(
        actual.fecha,
        actual.hora_inicio,
        actual.hora_fin,
      );
    }

    const resultado =
      await this.databaseService.query(
        `
        UPDATE disponibilidad d
        SET activo = $3
        FROM experiencias e,
             prestadores p,
             usuarios u
        WHERE d.id_disponibilidad = $1
          AND d.id_experiencia = e.id_experiencia
          AND e.id_prestador = p.id_prestador
          AND p.id_usuario = $2
          AND u.id_usuario = p.id_usuario
          AND p.estado = 'aprobado'
          AND u.activo = TRUE
          AND u.rol = 'prestador'
          AND (
            $3::boolean = FALSE
            OR (
              e.activo = TRUE
              AND (d.fecha + d.hora_inicio) >
                (CURRENT_TIMESTAMP AT TIME ZONE 'America/Lima')
            )
          )
        RETURNING
          d.id_disponibilidad,
          d.id_experiencia,
          TO_CHAR(d.fecha, 'YYYY-MM-DD') AS fecha,
          TO_CHAR(d.hora_inicio, 'HH24:MI') AS hora_inicio,
          TO_CHAR(d.hora_fin, 'HH24:MI') AS hora_fin,
          d.cupos_totales,
          d.cupos_disponibles,
          d.activo
        `,
        [id, idUsuario, dto.activo],
      );

    if (resultado.rows.length === 0) {
      throw new ConflictException(
        'No se pudo modificar el estado de la disponibilidad',
      );
    }

    return {
      mensaje: dto.activo
        ? 'Disponibilidad activada correctamente'
        : 'Disponibilidad desactivada correctamente',
      disponibilidad: resultado.rows[0],
    };
  }
}


