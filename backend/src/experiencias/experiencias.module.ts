
import { Module } from '@nestjs/common';

import { ExperienciasController } from './experiencias.controller';
import { ExperienciasService } from './experiencias.service';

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
    ExperienciasController,
  ],
  providers: [
    ExperienciasService,
  ],
  exports: [
    ExperienciasService,
  ],
})
export class ExperienciasModule {}
