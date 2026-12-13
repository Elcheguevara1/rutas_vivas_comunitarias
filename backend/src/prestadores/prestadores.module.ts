import { Module } from '@nestjs/common';

import { PrestadoresController } from './prestadores.controller';
import { PrestadoresService } from './prestadores.service';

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
    PrestadoresController,
  ],
  providers: [
    PrestadoresService,
  ],
  exports: [
    PrestadoresService,
  ],
})
export class PrestadoresModule {}