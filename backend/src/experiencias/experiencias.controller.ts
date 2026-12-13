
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

import { ExperienciasService } from './experiencias.service';

import { CrearExperienciaDto } from './dto/crear-experiencia.dto';
import { ActualizarExperienciaDto } from './dto/actualizar-experiencia.dto';
import { BuscarExperienciasDto } from './dto/buscar-experiencias.dto';
import { EstadoExperienciaDto } from './dto/estado-experiencia.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import type {
  AuthenticatedRequest,
} from '../auth/guards/jwt-auth.guard';

@Controller('api')
export class ExperienciasController {
  constructor(
    private readonly experienciasService: ExperienciasService,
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

  // GET /api/experiencias
  @Get('experiencias')
  findAll(@Query() dto: BuscarExperienciasDto) {
    return this.experienciasService.findAll(dto);
  }

  // GET /api/experiencias/mis-experiencias
  @Get('experiencias/mis-experiencias')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  findMisExperiencias(
    @Req() request: AuthenticatedRequest,
  ) {
    return this.experienciasService.findMisExperiencias(
      this.obtenerIdUsuario(request),
    );
  }

  // GET /api/prestadores/:id/experiencias
  @Get('prestadores/:id/experiencias')
  findPorPrestador(
    @Param('id') id: string,
    @Query() dto: BuscarExperienciasDto,
  ) {
    return this.experienciasService.findAll(dto, id);
  }

  // GET /api/experiencias/:id
  @Get('experiencias/:id')
  findOne(@Param('id') id: string) {
    return this.experienciasService.findOne(id);
  }

  // POST /api/experiencias
  @Post('experiencias')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CrearExperienciaDto,
  ) {
    return this.experienciasService.create(
      this.obtenerIdUsuario(request),
      dto,
    );
  }

  // PATCH /api/experiencias/:id
  @Patch('experiencias/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  update(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: ActualizarExperienciaDto,
  ) {
    return this.experienciasService.update(
      id,
      this.obtenerIdUsuario(request),
      dto,
    );
  }

  // PATCH /api/experiencias/:id/estado
  @Patch('experiencias/:id/estado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('prestador')
  actualizarEstado(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: EstadoExperienciaDto,
  ) {
    return this.experienciasService.actualizarEstado(
      id,
      this.obtenerIdUsuario(request),
      dto,
    );
  }
}
