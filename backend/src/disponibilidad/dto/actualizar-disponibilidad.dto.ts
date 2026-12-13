
import {
  IsString,
  IsDateString,
  Matches,
  IsInt,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';

export class ActualizarDisponibilidadDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsDateString({
    strict: true,
    strictSeparator: true,
  })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  fecha?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'La hora de inicio debe tener formato HH:mm',
  })
  hora_inicio?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'La hora de fin debe tener formato HH:mm',
  })
  hora_fin?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(1000)
  cupos_totales?: number;
}
