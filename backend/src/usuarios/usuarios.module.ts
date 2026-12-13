import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';
import { UsuariosService } from './usuarios.service';

@Module({
  imports: [DatabaseModule],
  providers: [UsuariosService],
  exports: [UsuariosService],
})
export class UsuariosModule {}