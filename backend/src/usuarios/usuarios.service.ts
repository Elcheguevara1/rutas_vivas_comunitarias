import {
  Injectable,
  ConflictException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

export type RolUsuario =
  | 'visitante'
  | 'prestador'
  | 'administrador';

export interface Usuario {
  id_usuario: string;
  nombres: string;
  apellidos: string;
  correo: string;
  telefono: string | null;
  rol: RolUsuario;
  activo: boolean;
  fecha_registro: Date;
}

export interface UsuarioCredenciales extends Usuario {
  password_hash: string;
}

export interface CrearUsuarioDatos {
  nombres: string;
  apellidos: string;
  correo: string;
  password_hash: string;
  telefono?: string;
}

@Injectable()
export class UsuariosService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  async buscarPorCorreo(
    correo: string,
  ): Promise<UsuarioCredenciales | null> {
    const resultado =
      await this.databaseService.query<UsuarioCredenciales>(
        `
        SELECT
          id_usuario,
          nombres,
          apellidos,
          correo,
          password_hash,
          telefono,
          rol,
          activo,
          fecha_registro
        FROM usuarios
        WHERE LOWER(correo) = LOWER($1)
        LIMIT 1
        `,
        [correo],
      );

    return resultado.rows[0] ?? null;
  }

  async buscarPorId(
    id: string,
  ): Promise<Usuario | null> {
    const resultado =
      await this.databaseService.query<Usuario>(
        `
        SELECT
          id_usuario,
          nombres,
          apellidos,
          correo,
          telefono,
          rol,
          activo,
          fecha_registro
        FROM usuarios
        WHERE id_usuario = $1
        LIMIT 1
        `,
        [id],
      );

    return resultado.rows[0] ?? null;
  }

  async crearVisitante(
    datos: CrearUsuarioDatos,
  ): Promise<Usuario> {
    try {
      const resultado =
        await this.databaseService.query<Usuario>(
          `
          INSERT INTO usuarios (
            nombres,
            apellidos,
            correo,
            password_hash,
            telefono,
            rol,
            activo
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            'visitante',
            TRUE
          )
          RETURNING
            id_usuario,
            nombres,
            apellidos,
            correo,
            telefono,
            rol,
            activo,
            fecha_registro
          `,
          [
            datos.nombres,
            datos.apellidos,
            datos.correo.trim().toLowerCase(),
            datos.password_hash,
            datos.telefono ?? null,
          ],
        );

      return resultado.rows[0];
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        throw new ConflictException(
          'El correo electronico ya se encuentra registrado',
        );
      }

      throw error;
    }
  }
}