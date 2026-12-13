import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsuariosService } from '../usuarios/usuarios.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new BadRequestException(
        'La contrasena no debe superar los 72 bytes',
      );
    }

    const passwordHash = await bcrypt.hash(
      dto.password,
      12,
    );

    const usuario =
      await this.usuariosService.crearVisitante({
        nombres: dto.nombres,
        apellidos: dto.apellidos,
        correo: dto.correo,
        password_hash: passwordHash,
        telefono: dto.telefono,
      });

    return {
      mensaje: 'Usuario registrado correctamente',
      usuario,
    };
  }

  async login(dto: LoginDto) {
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new UnauthorizedException(
        'Credenciales incorrectas',
      );
    }

    const usuario =
      await this.usuariosService.buscarPorCorreo(
        dto.correo,
      );

    if (
      !usuario ||
      !usuario.activo ||
      !/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(
        usuario.password_hash,
      )
    ) {
      throw new UnauthorizedException(
        'Credenciales incorrectas',
      );
    }

    const passwordValido = await bcrypt.compare(
      dto.password,
      usuario.password_hash,
    );

    if (!passwordValido) {
      throw new UnauthorizedException(
        'Credenciales incorrectas',
      );
    }

    const payload = {
      sub: usuario.id_usuario,
      rol: usuario.rol,
    };

    const accessToken =
      await this.jwtService.signAsync(payload);

    return {
      mensaje: 'Inicio de sesion exitoso',
      access_token: accessToken,
      token_type: 'Bearer',
      usuario: {
        id_usuario: usuario.id_usuario,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        telefono: usuario.telefono,
        rol: usuario.rol,
      },
    };
  }
}