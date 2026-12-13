
import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Body,
  Req,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';

import {
  UsuariosAdminService,
} from './usuarios-admin.service';

import {
  FiltroUsuariosDto,
} from './dto/filtro-usuarios.dto';

import {
  ActualizarEstadoUsuarioDto,
} from './dto/actualizar-estado-usuario.dto';

import {
  JwtAuthGuard,
} from '../auth/guards/jwt-auth.guard';

import type {
  AuthenticatedRequest,
} from '../auth/guards/jwt-auth.guard';

import {
  RolesGuard,
} from '../auth/guards/roles.guard';

import {
  Roles,
} from '../auth/decorators/roles.decorator';

@Controller('api/usuarios/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('administrador')
export class UsuariosAdminController {
  constructor(
    private readonly usuariosAdminService:
      UsuariosAdminService,
  ) {}

  @Get()
  listarUsuarios(
    @Query() dto: FiltroUsuariosDto,
  ) {
    return this.usuariosAdminService
      .listarUsuarios(dto);
  }

  @Get(':id')
  obtenerUsuario(
    @Param('id') id: string,
  ) {
    return this.usuariosAdminService
      .obtenerUsuario(id);
  }

  @Patch(':id/estado')
  actualizarEstado(
    @Param('id') id: string,
    @Body() dto: ActualizarEstadoUsuarioDto,
    @Req() request: AuthenticatedRequest,
  ) {
    if (!request.usuario) {
      throw new UnauthorizedException(
        'Usuario no autenticado',
      );
    }

    return this.usuariosAdminService
      .actualizarEstado(
        id,
        request.usuario.id_usuario,
        dto,
      );
  }
}
