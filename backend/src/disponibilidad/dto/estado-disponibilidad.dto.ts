
import { IsBoolean } from 'class-validator';

export class EstadoDisponibilidadDto {
  @IsBoolean()
  activo!: boolean;
}
