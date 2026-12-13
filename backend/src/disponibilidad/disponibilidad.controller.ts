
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

import { DisponibilidadService } from './disponibilidad.service';

import { CrearDisponibilidadDto } from './dto/crear-disponibilidad.dto';
import { ActualizarDisponibilidadDto } from './dto/actualizar-disponibilidad.dto';
import { BuscarDisponibilidadDto } from './dto/buscar-disponibilidad.dto';
import { EstadoDisponibilidadDto } from './dto/estado-disponibilidad.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import type {
  AuthenticatedRequest,
} from '../auth/guards/jwt-auth.guard';

@Controller('api')
export class DisponibilidadController {
  constructor(
    private readonly disponibilidadService: DisponibilidadService,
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

  // Consultar disponibilidad publica.
  @Get('experiencias/:id/disponibilidad')
  findAll(
    @Param('id') id: string,
    @Query() dto: BuscarDisponibilidadDto,
  ) {
    return this.disponibilidadService.findAll(
      id,
      dto,
    );
  }
    // Consultar disponibilidad privada del prestador.
  @Get('experiencias/:id/disponibilidad/gestion')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  findAllGestion(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.disponibilidadService.findAllGestion(
      id,
      this.obtenerIdUsuario(request),
    );
  }
  
  // Registrar disponibilidad propia.
  @Post('experiencias/:id/disponibilidad')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  create(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: CrearDisponibilidadDto,
  ) {
    return this.disponibilidadService.create(
      id,
      this.obtenerIdUsuario(request),
      dto,
    );
  }

  // Actualizar disponibilidad propia.
  @Patch('disponibilidad/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  update(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: ActualizarDisponibilidadDto,
  ) {
    return this.disponibilidadService.update(
      id,
      this.obtenerIdUsuario(request),
      dto,
    );
  }

  // Activar o desactivar disponibilidad.
  @Patch('disponibilidad/:id/estado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  actualizarEstado(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: EstadoDisponibilidadDto,
  ) {
    return this.disponibilidadService.actualizarEstado(
      id,
      this.obtenerIdUsuario(request),
      dto,
    );
  }
}
