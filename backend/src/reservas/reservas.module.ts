import { Module } from '@nestjs/common';

import { ReservasController } from './reservas.controller';
import { ReservasService } from './reservas.service';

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
    ReservasController,
  ],

  providers: [
    ReservasService,
  ],

  exports: [
    ReservasService,
  ],
})
export class ReservasModule {}