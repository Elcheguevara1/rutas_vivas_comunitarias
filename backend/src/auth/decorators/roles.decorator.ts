import { SetMetadata } from '@nestjs/common';

import type {
  RolUsuario,
} from '../../usuarios/usuarios.service';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: RolUsuario[]) =>
  SetMetadata(ROLES_KEY, roles);