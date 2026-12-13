
import { Module } from '@nestjs/common';

import {
  UsuariosAdminController,
} from './usuarios-admin.controller';

import {
  UsuariosAdminService,
} from './usuarios-admin.service';

import {
  DatabaseModule,
} from '../database/database.module';

import {
  AuthModule,
} from '../auth/auth.module';

import {
  UsuariosModule,
} from '../usuarios/usuarios.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    UsuariosModule,
  ],

  controllers: [
    UsuariosAdminController,
  ],

  providers: [
    UsuariosAdminService,
  ],
})
export class UsuariosAdminModule {}

