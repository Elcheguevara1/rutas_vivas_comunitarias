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

import { ReservasService } from './reservas.service';

import { CrearReservaDto } from './dto/crear-reserva.dto';

import { BuscarReservasDto } from './dto/buscar-reservas.dto';

import { ActualizarEstadoReservaDto } from './dto/actualizar-estado-reserva.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';

import type { Usuario } from '../usuarios/usuarios.service';

@Controller('api/reservas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReservasController {
  constructor(
    private readonly reservasService: ReservasService,
  ) {}

  // ==========================================
  // OBTENER USUARIO AUTENTICADO
  // ==========================================

  private obtenerUsuario(
    request: AuthenticatedRequest,
  ): Usuario {
    if (!request.usuario) {
      throw new UnauthorizedException(
        'Usuario no autenticado',
      );
    }

    return request.usuario;
  }

  // ==========================================
  // REGISTRAR RESERVA
  // ==========================================

  @Post()
  @Roles('visitante')
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CrearReservaDto,
  ) {
    return this.reservasService.create(
      this.obtenerUsuario(request),
      dto,
    );
  }

  // ==========================================
  // CONSULTAR MIS RESERVAS
  // ==========================================

  @Get('mis-reservas')
  @Roles('visitante')
  findMisReservas(
    @Req() request: AuthenticatedRequest,
    @Query() dto: BuscarReservasDto,
  ) {
    return this.reservasService.findAll(
      this.obtenerUsuario(request),
      dto,
    );
  }

  // ==========================================
  // CONSULTAR RESERVAS DEL PRESTADOR
  // ==========================================

  @Get('prestador')
  @Roles('prestador')
  findReservasPrestador(
    @Req() request: AuthenticatedRequest,
    @Query() dto: BuscarReservasDto,
  ) {
    return this.reservasService.findAll(
      this.obtenerUsuario(request),
      dto,
    );
  }

  // ==========================================
  // CONSULTAR TODAS LAS RESERVAS
  // ==========================================

  @Get('admin')
  @Roles('administrador')
  findReservasAdmin(
    @Req() request: AuthenticatedRequest,
    @Query() dto: BuscarReservasDto,
  ) {
    return this.reservasService.findAll(
      this.obtenerUsuario(request),
      dto,
    );
  }

  // ==========================================
  // CONSULTAR DETALLE DE RESERVA
  // ==========================================

  @Get(':id')
  @Roles(
    'visitante',
    'prestador',
    'administrador',
  )
  findOne(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.reservasService.findOne(
      id,
      this.obtenerUsuario(request),
    );
  }

  // ==========================================
  // CANCELAR RESERVA
  // ==========================================

  @Patch(':id/cancelar')
  @Roles('visitante')
  cancelar(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.reservasService.cancelar(
      id,
      this.obtenerUsuario(request),
    );
  }

  // ==========================================
  // ACTUALIZAR ESTADO DE RESERVA
  // ==========================================

  @Patch(':id/estado')
  @Roles('prestador')
  actualizarEstado(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: ActualizarEstadoReservaDto,
  ) {
    return this.reservasService.actualizarEstado(
      id,
      this.obtenerUsuario(request),
      dto,
    );
  }
}