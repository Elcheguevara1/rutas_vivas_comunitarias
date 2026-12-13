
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
import { ActualizarPrestadorDto } from './dto/actualizar-prestador.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import type {
  AuthenticatedRequest,
} from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/prestadores')
export class PrestadoresController {
  constructor(
    private readonly prestadoresService: PrestadoresService,
  ) {}

  private obtenerIdUsuario(
    request: AuthenticatedRequest,
  ): string {
    if (!request.usuario) {
      throw new UnauthorizedException(
        'Usuario no autenticado',
      );
    }

    return request.usuario.id_usuario;
  }

  // Listar prestadores aprobados.

  @Get()
  findAll(@Query() dto: BuscarPrestadoresDto) {
    return this.prestadoresService.findAll(dto);
  }

  // Consultar prestadores cercanos.

  @Get('cercanos')
  findCercanos(@Query() dto: PrestadoresCercanosDto) {
    return this.prestadoresService.findCercanos(dto);
  }

  // Listado administrativo.

  @Get('admin/listado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('administrador')
  findAllAdmin() {
    return this.prestadoresService.findAllAdmin();
  }

  // Consultar emprendimiento propio.

  @Get('mi-emprendimiento')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  obtenerMiEmprendimiento(
    @Req() request: AuthenticatedRequest,
  ) {
    return this.prestadoresService.obtenerMiEmprendimiento(
      this.obtenerIdUsuario(request),
    );
  }

  // Actualizar emprendimiento propio.

  @Patch('mi-emprendimiento')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  actualizarMiEmprendimiento(
    @Req() request: AuthenticatedRequest,
    @Body() dto: ActualizarPrestadorDto,
  ) {
    return this.prestadoresService.actualizarMiEmprendimiento(
      this.obtenerIdUsuario(request),
      dto,
    );
  }

  // Consultar prestador aprobado por ID.

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.prestadoresService.findOne(id);
  }

  // Registrar solicitud de prestador.

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('visitante')
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CrearPrestadorDto,
  ) {
    return this.prestadoresService.create(
      this.obtenerIdUsuario(request),
      dto,
    );
  }

  // Actualizar estado administrativo.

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
