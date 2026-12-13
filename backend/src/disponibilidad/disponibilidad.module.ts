
import { Module } from '@nestjs/common';

import { DisponibilidadController } from './disponibilidad.controller';
import { DisponibilidadService } from './disponibilidad.service';

import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { UsuariosModule } from '../usuarios/usuarios.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    UsuariosModule,
  ],
  controllers: [
    DisponibilidadController,
  ],
  providers: [
    DisponibilidadService,
  ],
  exports: [
    DisponibilidadService,
  ],
})
export class DisponibilidadModule {}
