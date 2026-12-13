import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { RutasModule } from './rutas/rutas.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { PrestadoresModule } from './prestadores/prestadores.module';
import { ExperienciasModule } from './experiencias/experiencias.module';
import { DisponibilidadModule } from './disponibilidad/disponibilidad.module';
import { ReservasModule } from './reservas/reservas.module';
import { EstadisticasModule } from './estadisticas/estadisticas.module';
import { UsuariosAdminModule } from './usuarios-admin/usuarios-admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    DatabaseModule,
    HealthModule,
    RutasModule,
    UsuariosModule,
    AuthModule,
    PrestadoresModule,
    ExperienciasModule,
    DisponibilidadModule,
    ReservasModule,
    EstadisticasModule,
    UsuariosAdminModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}