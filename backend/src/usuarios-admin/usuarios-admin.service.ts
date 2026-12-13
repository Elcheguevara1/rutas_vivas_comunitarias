
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';

import {
  DatabaseService,
} from '../database/database.service';

import {
  FiltroUsuariosDto,
} from './dto/filtro-usuarios.dto';

import {
  ActualizarEstadoUsuarioDto,
} from './dto/actualizar-estado-usuario.dto';

@Injectable()
export class UsuariosAdminService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  // VALIDAR IDENTIFICADOR

  private validarId(id: string): void {
    if (
      !/^[1-9]\d{0,18}$/.test(id) ||
      BigInt(id) > 9223372036854775807n
    ) {
      throw new BadRequestException(
        'Identificador de usuario invalido',
      );
    }
  }

  // LISTAR USUARIOS

  async listarUsuarios(dto: FiltroUsuariosDto) {
    const pagina = dto.pagina ?? 1;
    const limite = dto.limite ?? 20;
    const offset = (pagina - 1) * limite;

    const parametros: unknown[] = [];
    const condiciones: string[] = ['TRUE'];

    if (dto.buscar) {
      parametros.push(`%${dto.buscar}%`);

      const posicion = parametros.length;

      condiciones.push(`
        (
          CONCAT_WS(
            ' ',
            u.nombres,
            u.apellidos
          ) ILIKE $${posicion}
          OR u.correo ILIKE $${posicion}
        )
      `);
    }

    if (dto.rol) {
      parametros.push(dto.rol);

      condiciones.push(
        `u.rol = $${parametros.length}`,
      );
    }

    if (dto.estado) {
      parametros.push(dto.estado === 'activo');

      condiciones.push(
        `u.activo = $${parametros.length}`,
      );
    }

    const where = condiciones.join(' AND ');

    const posicionLimite = parametros.length + 1;
    const posicionOffset = parametros.length + 2;

    const resultado = await this.database.query(
      `
      WITH filtrados AS (
        SELECT
          u.id_usuario::text AS id_usuario,
          u.nombres,
          u.apellidos,
          u.correo,
          u.telefono,
          u.rol,
          u.activo,
          u.fecha_registro,
          p.id_prestador::text AS id_prestador,
          p.nombre_comercial,
          p.estado AS estado_prestador
        FROM usuarios u
        LEFT JOIN prestadores p
          ON p.id_usuario = u.id_usuario
        WHERE ${where}
      ),

      pagina_usuarios AS (
        SELECT *
        FROM filtrados
        ORDER BY id_usuario::bigint DESC
        LIMIT $${posicionLimite}
        OFFSET $${posicionOffset}
      )

      SELECT
        (
          SELECT COUNT(*)::int
          FROM filtrados
        ) AS total,

        (
          SELECT jsonb_build_object(
            'usuarios_totales', COUNT(*)::int,
            'usuarios_activos',
              COUNT(*) FILTER (
                WHERE activo = TRUE
              )::int,
            'usuarios_inactivos',
              COUNT(*) FILTER (
                WHERE activo = FALSE
              )::int,
            'usuarios_visitantes',
              COUNT(*) FILTER (
                WHERE rol = 'visitante'
              )::int,
            'usuarios_prestadores',
              COUNT(*) FILTER (
                WHERE rol = 'prestador'
              )::int,
            'usuarios_administradores',
              COUNT(*) FILTER (
                WHERE rol = 'administrador'
              )::int
          )
          FROM usuarios
        ) AS indicadores,

        COALESCE(
          (
            SELECT jsonb_agg(
              to_jsonb(pu)
              ORDER BY pu.id_usuario::bigint DESC
            )
            FROM pagina_usuarios pu
          ),
          '[]'::jsonb
        ) AS usuarios
      `,
      [...parametros, limite, offset],
    );

    const fila = resultado.rows[0];
    const total = Number(fila.total);

    return {
      total,
      pagina,
      limite,
      total_paginas: Math.ceil(total / limite),
      indicadores: fila.indicadores,
      usuarios: fila.usuarios,
    };
  }

  // CONSULTAR DETALLE DE USUARIO

  async obtenerUsuario(id: string) {
    this.validarId(id);

    const resultado = await this.database.query(
      `
      SELECT
        u.id_usuario::text AS id_usuario,
        u.nombres,
        u.apellidos,
        u.correo,
        u.telefono,
        u.rol,
        u.activo,
        u.fecha_registro,

        p.id_prestador::text AS id_prestador,
        p.nombre_comercial,
        p.estado AS estado_prestador,

        (
          SELECT COUNT(*)::int
          FROM reservas r
          WHERE r.id_usuario = u.id_usuario
        ) AS total_reservas,

        (
          SELECT COUNT(*)::int
          FROM experiencias e
          WHERE e.id_prestador = p.id_prestador
        ) AS total_experiencias

      FROM usuarios u

      LEFT JOIN prestadores p
        ON p.id_usuario = u.id_usuario

      WHERE u.id_usuario = $1
      `,
      [id],
    );

    if (resultado.rowCount === 0) {
      throw new NotFoundException(
        'Usuario no encontrado',
      );
    }

    return {
      usuario: resultado.rows[0],
    };
  }

  // ACTIVAR O DESACTIVAR USUARIO

  async actualizarEstado(
    id: string,
    idAdministrador: string,
    dto: ActualizarEstadoUsuarioDto,
  ) {
    this.validarId(id);
    this.validarId(idAdministrador);

    if (id === idAdministrador) {
      throw new ForbiddenException(
        'No puede modificar su propia cuenta',
      );
    }

    return this.database.transaction(
      async (client) => {
        const administrador = await client.query(
          `
          SELECT id_usuario
          FROM usuarios
          WHERE id_usuario = $1
            AND rol = 'administrador'
            AND activo = TRUE
          FOR SHARE
          `,
          [idAdministrador],
        );

        if (administrador.rowCount === 0) {
          throw new ForbiddenException(
            'Administrador no autorizado',
          );
        }

        const consulta = await client.query(
          `
          SELECT
            id_usuario,
            rol,
            activo,
            password_hash
          FROM usuarios
          WHERE id_usuario = $1
          FOR UPDATE
          `,
          [id],
        );

        if (consulta.rowCount === 0) {
          throw new NotFoundException(
            'Usuario no encontrado',
          );
        }

        const usuario = consulta.rows[0];

        if (usuario.rol === 'administrador') {
          throw new ForbiddenException(
            'Las cuentas administrativas estan protegidas',
          );
        }

        if (dto.activo === true) {
          const hashValido =
            typeof usuario.password_hash === 'string' &&
            /^\$2[ab]\$(0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{53}$/
              .test(usuario.password_hash);

          if (!hashValido) {
            throw new ConflictException(
              'La cuenta requiere una contrasena valida antes de ser activada',
            );
          }

          if (usuario.rol === 'prestador') {
            const prestador = await client.query(
              `
              SELECT id_prestador
              FROM prestadores
              WHERE id_usuario = $1
                AND estado = 'aprobado'
              `,
              [id],
            );

            if (prestador.rowCount === 0) {
              throw new ConflictException(
                'El usuario no tiene un emprendimiento aprobado',
              );
            }
          }
        }

        const actualizado = await client.query(
          `
          UPDATE usuarios
          SET activo = $2
          WHERE id_usuario = $1

          RETURNING
            id_usuario::text AS id_usuario,
            nombres,
            apellidos,
            correo,
            telefono,
            rol,
            activo,
            fecha_registro
          `,
          [id, dto.activo],
        );

        return {
          mensaje: dto.activo
            ? 'Usuario activado correctamente'
            : 'Usuario desactivado correctamente',
          usuario: actualizado.rows[0],
        };
      },
    );
  }
}
