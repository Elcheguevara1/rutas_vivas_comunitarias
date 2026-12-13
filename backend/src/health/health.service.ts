import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

@Injectable()
export class HealthService {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  async check() {
    try {
      await this.databaseService.query('SELECT 1');

      return {
        status: 'ok',
        sistema: 'Rutas Vivas Comunitarias',
        servidor: 'NestJS',
        base_datos: 'PostgreSQL',
        conexion: 'activa',
        fecha: new Date().toISOString(),
        uptime_segundos: Math.floor(process.uptime()),
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        conexion: 'no disponible',
      });
    }
  }
}