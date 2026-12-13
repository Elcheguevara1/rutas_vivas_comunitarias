import {
  IsString,
  IsInt,
  Min,
  Max,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class CrearReservaDto {
  @IsString()
  @Matches(/^[1-9][0-9]{0,18}$/, {
    message: 'El identificador de disponibilidad no es valido',
  })
  id_disponibilidad!: string;

  @IsInt()
  @Min(1)
  @Max(1000)
  cantidad_personas!: number;

  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  @IsString()
  @MaxLength(1000)
  observaciones?: string;
}