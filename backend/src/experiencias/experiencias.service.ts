
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { CrearExperienciaDto } from './dto/crear-experiencia.dto';
import { ActualizarExperienciaDto } from './dto/actualizar-experiencia.dto';
import { BuscarExperienciasDto } from './dto/buscar-experiencias.dto';
import { EstadoExperienciaDto } from './dto/estado-experiencia.dto';

@Injectable()
export class ExperienciasService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // Validar identificadores BIGINT de PostgreSQL.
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

  // Identificar al prestador aprobado mediante su usuario.
  private async obtenerPrestador(idUsuario: string) {
    this.validarId(idUsuario);

    const resultado = await this.databaseService.query(
      `
      SELECT p.id_prestador, p.nombre_comercial
      FROM prestadores p
      INNER JOIN usuarios u
        ON p.id_usuario = u.id_usuario
      WHERE p.id_usuario = $1
        AND p.estado = 'aprobado'
        AND u.activo = TRUE
        AND u.rol = 'prestador'
      `,
      [idUsuario],
    );

    if (resultado.rows.length === 0) {
      throw new ForbiddenException(
        'No tiene un registro de prestador aprobado',
      );
    }

    return resultado.rows[0];
  }

  // Consultar catalogo publico.
  async findAll(
    dto: BuscarExperienciasDto,
    idPrestador?: string,
  ) {
    const pagina = dto.pagina ?? 1;
    const limite = dto.limite ?? 20;
    const offset = (pagina - 1) * limite;

    if (
      dto.precio_min != null &&
      dto.precio_max != null &&
      dto.precio_min > dto.precio_max
    ) {
      throw new BadRequestException(
        'El precio minimo no puede superar al precio maximo',
      );
    }

    const condiciones: string[] = [
      'e.activo = TRUE',
      "p.estado = 'aprobado'",
    ];

    const parametros: unknown[] = [];

    if (idPrestador !== undefined) {
      this.validarId(idPrestador);

      const prestador = await this.databaseService.query(
        `
        SELECT id_prestador
        FROM prestadores
        WHERE id_prestador = $1
          AND estado = 'aprobado'
        `,
        [idPrestador],
      );

      if (prestador.rows.length === 0) {
        throw new NotFoundException(
          'Prestador turistico no encontrado',
        );
      }

      parametros.push(idPrestador);

      condiciones.push(
        `e.id_prestador = $${parametros.length}`,
      );
    }

    if (dto.buscar?.trim()) {
      parametros.push(`%${dto.buscar.trim()}%`);

      condiciones.push(
        `(e.titulo ILIKE $${parametros.length}
        OR e.descripcion ILIKE $${parametros.length})`,
      );
    }

    if (dto.categoria?.trim()) {
      parametros.push(dto.categoria.trim());

      condiciones.push(
        `LOWER(e.categoria) = LOWER($${parametros.length})`,
      );
    }

    if (dto.precio_min != null) {
      parametros.push(dto.precio_min);

      condiciones.push(
        `e.precio >= $${parametros.length}`,
      );
    }

    if (dto.precio_max != null) {
      parametros.push(dto.precio_max);

      condiciones.push(
        `e.precio <= $${parametros.length}`,
      );
    }

    const where = condiciones.join(' AND ');

    const conteo = await this.databaseService.query(
      `
      SELECT COUNT(*)::int AS total
      FROM experiencias e
      INNER JOIN prestadores p
        ON e.id_prestador = p.id_prestador
      WHERE ${where}
      `,
      parametros,
    );

    const total = Number(conteo.rows[0].total);

    parametros.push(limite);
    const posicionLimite = parametros.length;

    parametros.push(offset);
    const posicionOffset = parametros.length;

    const resultado = await this.databaseService.query(
      `
      SELECT
        e.id_experiencia,
        e.id_prestador,
        p.nombre_comercial,
        e.titulo,
        e.descripcion,
        e.categoria,
        e.precio,
        e.duracion_minutos,
        e.imagen_url,
        e.activo,
        e.fecha_creacion
      FROM experiencias e
      INNER JOIN prestadores p
        ON e.id_prestador = p.id_prestador
      WHERE ${where}
      ORDER BY e.id_experiencia
      LIMIT $${posicionLimite}
      OFFSET $${posicionOffset}
      `,
      parametros,
    );

    return {
      total,
      pagina,
      limite,
      total_paginas: Math.ceil(total / limite),
      experiencias: resultado.rows,
    };
  }

  // Consultar una experiencia publica.
  async findOne(id: string) {
    this.validarId(id);

    const resultado = await this.databaseService.query(
      `
      SELECT
        e.id_experiencia,
        e.id_prestador,
        p.nombre_comercial,
        e.titulo,
        e.descripcion,
        e.categoria,
        e.precio,
        e.duracion_minutos,
        e.imagen_url,
        e.activo,
        e.fecha_creacion
      FROM experiencias e
      INNER JOIN prestadores p
        ON e.id_prestador = p.id_prestador
      WHERE e.id_experiencia = $1
        AND e.activo = TRUE
        AND p.estado = 'aprobado'
      `,
      [id],
    );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'Experiencia turistica no encontrada',
      );
    }

    return resultado.rows[0];
  }

  // Consultar experiencias propias, activas e inactivas.
  async findMisExperiencias(idUsuario: string) {
    const prestador =
      await this.obtenerPrestador(idUsuario);

    const resultado = await this.databaseService.query(
      `
      SELECT
        id_experiencia,
        id_prestador,
        titulo,
        descripcion,
        categoria,
        precio,
        duracion_minutos,
        imagen_url,
        activo,
        fecha_creacion
      FROM experiencias
      WHERE id_prestador = $1
      ORDER BY id_experiencia
      `,
      [prestador.id_prestador],
    );

    return {
      prestador,
      total: resultado.rows.length,
      experiencias: resultado.rows,
    };
  }

  // Registrar una experiencia propia.
  async create(
    idUsuario: string,
    dto: CrearExperienciaDto,
  ) {
    this.validarId(idUsuario);

    const resultado = await this.databaseService.query(
      `
      INSERT INTO experiencias (
        id_prestador,
        titulo,
        descripcion,
        categoria,
        precio,
        duracion_minutos,
        imagen_url,
        activo
      )
      SELECT
        p.id_prestador,
        $2, $3, $4, $5, $6, $7, TRUE
      FROM prestadores p
      INNER JOIN usuarios u
        ON p.id_usuario = u.id_usuario
      WHERE p.id_usuario = $1
        AND p.estado = 'aprobado'
        AND u.activo = TRUE
        AND u.rol = 'prestador'
      RETURNING *
      `,
      [
        idUsuario,
        dto.titulo,
        dto.descripcion,
        dto.categoria ?? null,
        dto.precio,
        dto.duracion_minutos,
        dto.imagen_url ?? null,
      ],
    );

    if (resultado.rows.length === 0) {
      throw new ForbiddenException(
        'No tiene permisos para registrar experiencias',
      );
    }

    return {
      mensaje: 'Experiencia registrada correctamente',
      experiencia: resultado.rows[0],
    };
  }

  // Actualizar exclusivamente una experiencia propia.
  async update(
    id: string,
    idUsuario: string,
    dto: ActualizarExperienciaDto,
  ) {
    this.validarId(id);
    this.validarId(idUsuario);

    const campos: string[] = [];
    const parametros: unknown[] = [id, idUsuario];

    const agregarCampo = (
      columna: string,
      valor: unknown,
    ) => {
      if (valor !== undefined) {
        parametros.push(valor);

        campos.push(
          `${columna} = $${parametros.length}`,
        );
      }
    };

    agregarCampo('titulo', dto.titulo);
    agregarCampo('descripcion', dto.descripcion);
    agregarCampo('categoria', dto.categoria);
    agregarCampo('precio', dto.precio);
    agregarCampo(
      'duracion_minutos',
      dto.duracion_minutos,
    );
    agregarCampo('imagen_url', dto.imagen_url);

    if (campos.length === 0) {
      throw new BadRequestException(
        'Debe enviar al menos un campo para actualizar',
      );
    }

    const resultado = await this.databaseService.query(
      `
      UPDATE experiencias e
      SET ${campos.join(', ')}
      FROM prestadores p, usuarios u
      WHERE e.id_experiencia = $1
        AND e.id_prestador = p.id_prestador
        AND p.id_usuario = $2
        AND u.id_usuario = p.id_usuario
        AND p.estado = 'aprobado'
        AND u.activo = TRUE
        AND u.rol = 'prestador'
      RETURNING e.*
      `,
      parametros,
    );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'Experiencia propia no encontrada',
      );
    }

    return {
      mensaje: 'Experiencia actualizada correctamente',
      experiencia: resultado.rows[0],
    };
  }

  // Activar o desactivar una experiencia propia.
  async actualizarEstado(
    id: string,
    idUsuario: string,
    dto: EstadoExperienciaDto,
  ) {
    this.validarId(id);
    this.validarId(idUsuario);

    const resultado = await this.databaseService.query(
      `
      UPDATE experiencias e
      SET activo = $3
      FROM prestadores p, usuarios u
      WHERE e.id_experiencia = $1
        AND e.id_prestador = p.id_prestador
        AND p.id_usuario = $2
        AND u.id_usuario = p.id_usuario
        AND p.estado = 'aprobado'
        AND u.activo = TRUE
        AND u.rol = 'prestador'
      RETURNING e.*
      `,
      [id, idUsuario, dto.activo],
    );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'Experiencia propia no encontrada',
      );
    }

    return {
      mensaje: dto.activo
        ? 'Experiencia activada correctamente'
        : 'Experiencia desactivada correctamente',
      experiencia: resultado.rows[0],
    };
  }
}
