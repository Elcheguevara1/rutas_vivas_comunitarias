import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import {
  Pool,
  PoolClient,
  QueryResult,
  QueryResultRow,
} from 'pg';

@Injectable()
export class DatabaseService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(
    DatabaseService.name,
  );

  private readonly pool: Pool;

  constructor(
    private readonly configService: ConfigService,
  ) {
    this.pool = new Pool({
      host: this.configService.getOrThrow<string>('DB_HOST'),

      port: Number(
        this.configService.getOrThrow('DB_PORT'),
      ),

      database:
        this.configService.getOrThrow<string>('DB_NAME'),

      user:
        this.configService.getOrThrow<string>('DB_USER'),

      password:
        this.configService.getOrThrow<string>('DB_PASSWORD'),

      max: Number(
        this.configService.get('DB_POOL_MAX', 10),
      ),

      idleTimeoutMillis: Number(
        this.configService.get('DB_IDLE_TIMEOUT', 30000),
      ),

      connectionTimeoutMillis: Number(
        this.configService.get('DB_CONNECTION_TIMEOUT', 5000),
      ),
    });

    this.pool.on('error', (error: Error) => {
      this.logger.error(
        'Error inesperado en PostgreSQL',
        error.stack,
      );
    });
  }

  // ==========================================
  // VERIFICAR CONEXION AL INICIAR EL SERVIDOR
  // ==========================================

  async onModuleInit(): Promise<void> {
    try {
      await this.pool.query('SELECT 1');

      this.logger.log(
        'Conexion exitosa con PostgreSQL',
      );
    } catch (error) {
      this.logger.error(
        'No se pudo conectar con PostgreSQL',
      );

      throw error;
    }
  }

  // ==========================================
  // EJECUTAR CONSULTAS INDIVIDUALES
  // ==========================================

  async query<T extends QueryResultRow = QueryResultRow>(
    sql: string,
    params: unknown[] = [],
  ): Promise<QueryResult<T>> {
    return this.pool.query<T>(sql, params);
  }

  // ==========================================
  // EJECUTAR TRANSACCIONES SEGURAS
  // ==========================================

  async transaction<T>(
    callback: (client: PoolClient) => Promise<T>,
  ): Promise<T> {
    const client = await this.pool.connect();

    let descartarCliente = false;

    try {
      // Iniciar transaccion
      await client.query('BEGIN');

      // Ejecutar operaciones
      const resultado = await callback(client);

      // Confirmar cambios
      await client.query('COMMIT');

      return resultado;
    } catch (error) {
      try {
        // Revertir cambios si ocurre un error
        await client.query('ROLLBACK');
      } catch {
        descartarCliente = true;

        this.logger.error(
          'No se pudo revertir la transaccion PostgreSQL',
        );
      }

      throw error;
    } finally {
      // Liberar o descartar la conexion
      client.release(descartarCliente);
    }
  }

  // ==========================================
  // CERRAR CONEXIONES AL DETENER EL SERVIDOR
  // ==========================================

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();

    this.logger.log(
      'Pool de conexiones PostgreSQL cerrado',
    );
  }
}