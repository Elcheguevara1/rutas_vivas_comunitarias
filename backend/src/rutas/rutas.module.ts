import { Module } from '@nestjs/common';

import { RutasController } from './rutas.controller';
import { RutasService } from './rutas.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [RutasController],
  providers: [RutasService],
})
export class RutasModule {}