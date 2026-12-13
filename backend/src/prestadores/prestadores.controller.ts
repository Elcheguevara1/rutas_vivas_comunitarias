import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';

import { PrestadoresService } from './prestadores.service';

import { CrearPrestadorDto } from './dto/crear-prestador.dto';
import { ActualizarEstadoDto } from './dto/actualizar-estado.dto';
import { BuscarPrestadoresDto } from './dto/buscar-prestadores.dto';
import { PrestadoresCercanosDto } from './dto/prestadores-cercanos.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/prestadores')
export class PrestadoresController {
  constructor(
    private readonly prestadoresService: PrestadoresService,
  ) {}

  // GET /api/prestadores
  @Get()
  findAll(@Query() dto: BuscarPrestadoresDto) {
    return this.prestadoresService.findAll(dto);
  }

  // GET /api/prestadores/cercanos
  @Get('cercanos')
  findCercanos(@Query() dto: PrestadoresCercanosDto) {
    return this.prestadoresService.findCercanos(dto);
  }

  // GET /api/prestadores/admin/listado
  @Get('admin/listado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('administrador')
  findAllAdmin() {
    return this.prestadoresService.findAllAdmin();
  }

  // GET /api/prestadores/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.prestadoresService.findOne(id);
  }

  // POST /api/prestadores
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('visitante')
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CrearPrestadorDto,
  ) {
    if (!request.usuario) {
      throw new UnauthorizedException(
        'Usuario no autenticado',
      );
    }

    return this.prestadoresService.create(
      request.usuario.id_usuario,
      dto,
    );
  }

  // PATCH /api/prestadores/:id/estado
  @Patch(':id/estado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('administrador')
  actualizarEstado(
    @Param('id') id: string,
    @Body() dto: ActualizarEstadoDto,
  ) {
    return this.prestadoresService.actualizarEstado(
      id,
      dto,
    );
  }
}