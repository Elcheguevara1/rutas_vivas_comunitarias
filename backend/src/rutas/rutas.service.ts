import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

@Injectable()
export class RutasService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  private validarId(id: string): void {
    if (
      !/^[1-9]\d{0,18}$/.test(id) ||
      BigInt(id) > BigInt('9223372036854775807')
    ) {
      throw new BadRequestException(
        'El identificador de la ruta no es valido',
      );
    }
  }

  // Listar todas las rutas turisticas activas
  async findAll() {
    const resultado = await this.databaseService.query(`
      SELECT
        id_ruta,
        nombre,
        descripcion,
        distrito,
        provincia,
        departamento,
        categoria,
        dificultad,
        distancia_km,
        duracion_minutos,
        imagen_url
      FROM rutas
      WHERE activo = TRUE
      ORDER BY id_ruta
    `);

    return {
      total: resultado.rows.length,
      rutas: resultado.rows,
    };
  }

  // Consultar una ruta por su identificador
  async findOne(id: string) {
    this.validarId(id);

    const resultado = await this.databaseService.query(
      `
      SELECT
        id_ruta,
        nombre,
        descripcion,
        distrito,
        provincia,
        departamento,
        categoria,
        dificultad,
        distancia_km,
        duracion_minutos,
        imagen_url,
        ST_AsGeoJSON(trazado)::json AS trazado
      FROM rutas
      WHERE id_ruta = $1
        AND activo = TRUE
      `,
      [id],
    );

    if (resultado.rows.length === 0) {
      throw new NotFoundException(
        'Ruta turistica no encontrada',
      );
    }

    return resultado.rows[0];
  }

  // Consultar los puntos de interes de una ruta
  async findPuntos(id: string) {
    await this.findOne(id);

    const resultado = await this.databaseService.query(
      `
      SELECT
        id_punto,
        id_ruta,
        nombre,
        descripcion,
        categoria,
        ST_Y(ubicacion::geometry) AS latitud,
        ST_X(ubicacion::geometry) AS longitud,
        orden,
        imagen_url,
        contenido_ra_url
      FROM puntos_interes
      WHERE id_ruta = $1
        AND activo = TRUE
      ORDER BY orden
      `,
      [id],
    );

    return {
      id_ruta: id,
      total: resultado.rows.length,
      puntos_interes: resultado.rows,
    };
  }
}