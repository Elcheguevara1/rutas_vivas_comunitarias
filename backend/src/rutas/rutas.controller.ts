import {
  Controller,
  Get,
  Param,
} from '@nestjs/common';

import { RutasService } from './rutas.service';

@Controller('api/rutas')
export class RutasController {
  constructor(
    private readonly rutasService: RutasService,
  ) {}

  @Get()
  findAll() {
    return this.rutasService.findAll();
  }

  @Get(':id/puntos')
  findPuntos(@Param('id') id: string) {
    return this.rutasService.findPuntos(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rutasService.findOne(id);
  }
}