
import { IsBoolean } from 'class-validator';

export class EstadoExperienciaDto {
  @IsBoolean()
  activo!: boolean;
}
