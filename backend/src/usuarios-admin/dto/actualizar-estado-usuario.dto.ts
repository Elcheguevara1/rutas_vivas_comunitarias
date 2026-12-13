
import {
  IsBoolean,
  IsDefined,
} from 'class-validator';

export class ActualizarEstadoUsuarioDto {
  @IsDefined()
  @IsBoolean()
  activo!: boolean;
}
