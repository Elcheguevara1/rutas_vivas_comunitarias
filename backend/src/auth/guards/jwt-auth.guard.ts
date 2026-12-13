import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

import {
  UsuariosService,
  Usuario,
} from '../../usuarios/usuarios.service';

export interface AuthenticatedRequest extends Request {
  usuario?: Usuario;
}

interface JwtPayload {
  sub: string;
  rol: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usuariosService: UsuariosService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>();

    const authorization =
      request.headers.authorization;

    const [tipo, token, extra] =
      authorization?.split(' ') ?? [];

    if (tipo !== 'Bearer' || !token || extra) {
      throw new UnauthorizedException(
        'Token de acceso requerido',
      );
    }

    let payload: JwtPayload;

    try {
      payload =
        await this.jwtService.verifyAsync<JwtPayload>(
          token,
          {
            algorithms: ['HS256'],
          },
        );
    } catch {
      throw new UnauthorizedException(
        'Token invalido o expirado',
      );
    }

    if (
      typeof payload.sub !== 'string' ||
      !/^[1-9]\d{0,18}$/.test(payload.sub) ||
      BigInt(payload.sub) > 9223372036854775807n
    ) {
      throw new UnauthorizedException(
        'Token invalido',
      );
    }

    const usuario =
      await this.usuariosService.buscarPorId(
        payload.sub,
      );

    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException(
        'Usuario no autorizado',
      );
    }

    request.usuario = usuario;

    return true;
  }
}