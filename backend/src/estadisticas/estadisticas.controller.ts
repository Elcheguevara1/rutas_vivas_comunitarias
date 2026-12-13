
import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';

import { EstadisticasService } from './estadisticas.service';

import { FiltroEstadisticasDto } from './dto/filtro-estadisticas.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import type {
  AuthenticatedRequest,
} from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/estadisticas')
export class EstadisticasController {
  constructor(
    private readonly estadisticasService: EstadisticasService,
  ) {}

  @Get('prestador')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  obtenerEstadisticasPrestador(
    @Req() request: AuthenticatedRequest,
    @Query() dto: FiltroEstadisticasDto,
  ) {
    if (!request.usuario) {
      throw new UnauthorizedException(
        'Usuario no autenticado',
      );
    }

    return this.estadisticasService
      .obtenerEstadisticasPrestador(
        request.usuario.id_usuario,
        dto,
      );
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('administrador')
  obtenerEstadisticasAdmin(
    @Req() request: AuthenticatedRequest,
    @Query() dto: FiltroEstadisticasDto,
  ) {
    if (!request.usuario) {
      throw new UnauthorizedException(
        'Usuario no autenticado',
      );
    }

    return this.estadisticasService
      .obtenerEstadisticasAdmin(dto);
  }
}
