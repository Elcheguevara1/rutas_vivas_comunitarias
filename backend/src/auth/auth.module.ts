import { Module } from '@nestjs/common';

import {
  ConfigModule,
  ConfigService,
} from '@nestjs/config';

import { JwtModule } from '@nestjs/jwt';

import {
  ThrottlerModule,
} from '@nestjs/throttler';

import {
  UsuariosModule,
} from '../usuarios/usuarios.module';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

import {
  JwtAuthGuard,
} from './guards/jwt-auth.guard';

import {
  RolesGuard,
} from './guards/roles.guard';

@Module({
  imports: [
    ConfigModule,

    UsuariosModule,

    JwtModule.registerAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory: (configService: ConfigService) => {
        const secret =
          configService.getOrThrow<string>(
            'JWT_SECRET',
          );

        const expiresIn = Number(
          configService.getOrThrow(
            'JWT_EXPIRES_IN',
          ),
        );

        if (!/^[a-f0-9]{96}$/i.test(secret)) {
          throw new Error(
            'JWT_SECRET no tiene el formato seguro esperado',
          );
        }

        if (
          !Number.isInteger(expiresIn) ||
          expiresIn <= 0 ||
          expiresIn > 86400
        ) {
          throw new Error(
            'JWT_EXPIRES_IN no es valido',
          );
        }

        return {
          secret,
          signOptions: {
            algorithm: 'HS256',
            expiresIn,
          },
          verifyOptions: {
            algorithms: ['HS256'],
          },
        };
      },
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 5,
      },
    ]),
  ],

  controllers: [AuthController],

  providers: [
    AuthService,
    JwtAuthGuard,
    RolesGuard,
  ],

  exports: [
    AuthService,
    JwtAuthGuard,
    RolesGuard,
    JwtModule,
  ],
})
export class AuthModule {}
