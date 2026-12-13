import { ActualizarPrestadorDto } from './dto/actualizar-prestador.dto';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

import { CrearPrestadorDto } from './dto/crear-prestador.dto';
import { ActualizarEstadoDto } from './dto/actualizar-estado.dto';
import { BuscarPrestadoresDto } from './dto/buscar-prestadores.dto';
import { PrestadoresCercanosDto } from './dto/prestadores-cercanos.dto';

@Injectable()
export class PrestadoresService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  // Validar identificadores BIGINT
  private validarId(id: string): void {
    if (
      !/^[1-9]\d{0,18}$/.test(id) ||
      BigInt(id) > BigInt('9223372036854775807')
    ) {
      throw new BadRequestException(
        'El identificador del prestador no es valido',
      );
    }
  }


  // Consultar emprendimiento del prestador autenticado.
  async obtenerMiEmprendimiento(idUsuario: string) {
    this.validarId(idUsuario);

    const resultado = await this.databaseService.query(
      `
      SELECT
        p.id_prestador,
        p.id_usuario,
        p.nombre_comercial,
        p.descripcion,
        p.categoria,
        p.direccion,
        p.telefono_contacto,
        ST_Y(p.ubicacion::geometry) AS latitud,
        ST_X(p.ubicacion::geometry) AS longitud,
        p.imagen_url,
        p.estado,
        p.fecha_registro,
        u.nombres,
        u.apellidos,
        u.correo,
        u.rol,
        u.activo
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
      throw new NotFoundException(
        'Emprendimiento propio no encontrado',
      );
    }

    return {
      prestador: resultado.rows[0],
    };
  }

  // Actualizar datos comerciales del emprendimiento propio.
  async actualizarMiEmprendimiento(
    idUsuario: string,
    dto: ActualizarPrestadorDto,
  ) {
    this.validarId(idUsuario);

    const campos: string[] = [];
    const parametros: unknown[] = [idUsuario];

    const agregarCampo = (
      campo: string,
      valor: unknown,
    ) => {
      parametros.push(valor);
      campos.push(
        `${campo} = $${parametros.length}`,
      );
    };

    if (dto.nombre_comercial !== undefined) {
      agregarCampo(
        'nombre_comercial',
        dto.nombre_comercial,
      );
    }

    if (dto.descripcion !== undefined) {
      agregarCampo(
        'descripcion',
        dto.descripcion || null,
      );
    }

    if (dto.categoria !== undefined) {
      agregarCampo(
        'categoria',
        dto.categoria,
      );
    }

    if (dto.direccion !== undefined) {
      agregarCampo(
        'direccion',
        dto.direccion || null,
      );
    }

    if (dto.telefono_contacto !== undefined) {
      agregarCampo(
        'telefono_contacto',
        dto.telefono_contacto || null,
      );
    }

    if (dto.imagen_url !== undefined) {
      agregarCampo(
        'imagen_url',
        dto.imagen_url || null,
      );
    }

    if (
      dto.latitud !== undefined ||
      dto.longitud !== undefined
    ) {
      if (
        dto.latitud === undefined ||
        dto.longitud === undefined
      ) {
        throw new BadRequestException(
          'Debe proporcionar latitud y longitud',
        );
      }

      parametros.push(dto.longitud);
      const posicionLongitud = parametros.length;

      parametros.push(dto.latitud);
      const posicionLatitud = parametros.length;

      campos.push(
        `ubicacion = ST_SetSRID(
          ST_MakePoint(
            $${posicionLongitud}::double precision,
            $${posicionLatitud}::double precision
          ),
          4326
        )::geography`,
      );
    }

    if (campos.length === 0) {
      throw new BadRequestException(
        'No se proporcionaron datos para actualizar',
      );
    }

    const resultado = await this.databaseService.query(
      `
      UPDATE prestadores p
      SET ${campos.join(', ')}
      FROM usuarios u
      WHERE p.id_usuario = $1
        AND u.id_usuario = p.id_usuario
        AND p.estado = 'aprobado'
        AND u.activo = TRUE
        AND u.rol = 'prestador'
      RETURNING
        p.id_prestador,
        p.id_usuario,
        p.nombre_comercial,
        p.descripcion,
        p.categoria,
        p.direccion,
        p.telefono_contacto,
        ST_Y(p.ubicacion::geometry) AS latitud,
        ST_X(p.ubicacion::geometry) AS longitud,
        p.imagen_url,
        p.estado,
        p.fecha_registro,
        u.nombres,
        u.apellidos,
        u.correo,
        u.rol,
        u.activo
      `,
      parametros,
    );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'Emprendimiento propio no encontrado',
      );
    }

    return {
      mensaje:
        'Emprendimiento actualizado correctamente',
      prestador: resultado.rows[0],
    };
  }

  // Listar prestadores aprobados
  async findAll(dto: BuscarPrestadoresDto) {
    const pagina = dto.pagina ?? 1;
    const limite = dto.limite ?? 20;
    const offset = (pagina - 1) * limite;

    const condiciones: string[] = [
      "estado = 'aprobado'",
    ];

    const parametros: unknown[] = [];

    if (dto.buscar?.trim()) {
      parametros.push(`%${dto.buscar.trim()}%`);

      condiciones.push(
        `nombre_comercial ILIKE $${parametros.length}`,
      );
    }

    if (dto.categoria?.trim()) {
      parametros.push(dto.categoria.trim());

      condiciones.push(
        `LOWER(categoria) = LOWER($${parametros.length})`,
      );
    }

    const where = condiciones.join(' AND ');

    const conteo = await this.databaseService.query(
      `
      SELECT COUNT(*)::int AS total
      FROM prestadores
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
        id_prestador,
        nombre_comercial,
        descripcion,
        categoria,
        direccion,
        telefono_contacto,
        ST_Y(ubicacion::geometry) AS latitud,
        ST_X(ubicacion::geometry) AS longitud,
        imagen_url,
        estado
      FROM prestadores
      WHERE ${where}
      ORDER BY id_prestador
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
      prestadores: resultado.rows,
    };
  }

  // Consultar un prestador aprobado
  async findOne(id: string) {
    this.validarId(id);

    const resultado = await this.databaseService.query(
      `
      SELECT
        id_prestador,
        nombre_comercial,
        descripcion,
        categoria,
        direccion,
        telefono_contacto,
        ST_Y(ubicacion::geometry) AS latitud,
        ST_X(ubicacion::geometry) AS longitud,
        imagen_url,
        estado
      FROM prestadores
      WHERE id_prestador = $1
        AND estado = 'aprobado'
      `,
      [id],
    );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'Prestador turistico no encontrado',
      );
    }

    return resultado.rows[0];
  }

  // Buscar prestadores cercanos mediante PostGIS
  async findCercanos(dto: PrestadoresCercanosDto) {
    const radioKm = dto.radio_km ?? 5;
    const radioMetros = radioKm * 1000;

    const resultado = await this.databaseService.query(
      `
      SELECT
        id_prestador,
        nombre_comercial,
        categoria,
        direccion,
        telefono_contacto,
        ST_Y(ubicacion::geometry) AS latitud,
        ST_X(ubicacion::geometry) AS longitud,
        imagen_url,
        ROUND(
          (
            ST_Distance(
              ubicacion,
              ST_SetSRID(
                ST_MakePoint($1, $2),
                4326
              )::geography
            ) / 1000
          )::numeric,
          2
        ) AS distancia_km
      FROM prestadores
      WHERE estado = 'aprobado'
        AND ubicacion IS NOT NULL
        AND ST_DWithin(
          ubicacion,
          ST_SetSRID(
            ST_MakePoint($1, $2),
            4326
          )::geography,
          $3
        )
      ORDER BY ST_Distance(
        ubicacion,
        ST_SetSRID(
          ST_MakePoint($1, $2),
          4326
        )::geography
      ), id_prestador
      LIMIT 100
      `,
      [
        dto.longitud,
        dto.latitud,
        radioMetros,
      ],
    );

    return {
      ubicacion_consultada: {
        latitud: dto.latitud,
        longitud: dto.longitud,
      },
      radio_km: radioKm,
      total: resultado.rows.length,
      prestadores: resultado.rows,
    };
  }

  // Registrar una solicitud de prestador
  async create(
    idUsuario: string,
    dto: CrearPrestadorDto,
  ) {
    this.validarId(idUsuario);

    try {
      const resultado = await this.databaseService.query(
        `
        INSERT INTO prestadores (
          id_usuario,
          nombre_comercial,
          descripcion,
          categoria,
          direccion,
          telefono_contacto,
          ubicacion,
          imagen_url,
          estado
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          CASE
            WHEN $7::double precision IS NOT NULL
             AND $8::double precision IS NOT NULL
            THEN ST_SetSRID(
              ST_MakePoint(
                $8::double precision,
                $7::double precision
              ),
              4326
            )::geography
            ELSE NULL
          END,
          $9,
          'pendiente'
        )
        RETURNING
          id_prestador,
          id_usuario,
          nombre_comercial,
          categoria,
          estado,
          fecha_registro
        `,
        [
          idUsuario,
          dto.nombre_comercial,
          dto.descripcion ?? null,
          dto.categoria,
          dto.direccion ?? null,
          dto.telefono_contacto ?? null,
          dto.latitud ?? null,
          dto.longitud ?? null,
          dto.imagen_url ?? null,
        ],
      );

      return {
        mensaje:
          'Solicitud de prestador registrada correctamente',
        prestador: resultado.rows[0],
      };
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        throw new ConflictException(
          'El usuario ya tiene un registro de prestador',
        );
      }

      throw error;
    }
  }

  // Listado administrativo
  async findAllAdmin() {
    const resultado = await this.databaseService.query(
      `
      SELECT
        p.id_prestador,
        p.id_usuario,
        p.nombre_comercial,
        p.descripcion,
        p.categoria,
        p.direccion,
        p.telefono_contacto,
        ST_Y(p.ubicacion::geometry) AS latitud,
        ST_X(p.ubicacion::geometry) AS longitud,
        p.estado,
        p.fecha_registro,
        u.nombres,
        u.apellidos,
        u.correo,
        u.rol,
        u.activo
      FROM prestadores p
      INNER JOIN usuarios u
        ON p.id_usuario = u.id_usuario
      ORDER BY p.id_prestador
      `,
    );

    return {
      total: resultado.rows.length,
      prestadores: resultado.rows,
    };
  }

  // Actualizar estado y rol de forma atomica
  async actualizarEstado(
    id: string,
    dto: ActualizarEstadoDto,
  ) {
    this.validarId(id);

    const resultado = await this.databaseService.query(
      `
      WITH prestador_actualizado AS (
        UPDATE prestadores
        SET estado = $2
        WHERE id_prestador = $1
        RETURNING
          id_prestador,
          id_usuario,
          nombre_comercial,
          categoria,
          estado
      ),
      usuario_actualizado AS (
        UPDATE usuarios u
        SET rol = CASE
          WHEN p.estado = 'aprobado'
            THEN 'prestador'
          ELSE 'visitante'
        END
        FROM prestador_actualizado p
        WHERE u.id_usuario = p.id_usuario
          AND u.rol IN ('visitante', 'prestador')
        RETURNING u.id_usuario, u.rol
      )
      SELECT
        p.*,
        u.rol
      FROM prestador_actualizado p
      LEFT JOIN usuario_actualizado u
        ON p.id_usuario = u.id_usuario
      `,
      [id, dto.estado],
    );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'Prestador turistico no encontrado',
      );
    }

    return {
      mensaje: 'Estado actualizado correctamente',
      prestador: resultado.rows[0],
    };
  }
}
