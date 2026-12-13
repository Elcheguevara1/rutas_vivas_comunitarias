
import {
  IsOptional,
  IsString,
  IsNumber,
  IsInt,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

import { Transform } from 'class-transformer';

function convertirNumero(value: unknown): unknown {
  if (
    typeof value === 'string' &&
    value.trim() !== ''
  ) {
    return Number(value);
  }

  return value;
}

export class BuscarExperienciasDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  buscar?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoria?: string;

  @IsOptional()
  @Transform(({ value }) => convertirNumero(value))
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  precio_min?: number;

  @IsOptional()
  @Transform(({ value }) => convertirNumero(value))
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  precio_max?: number;

  @IsOptional()
  @Transform(({ value }) => convertirNumero(value))
  @IsInt()
  @Min(1)
  @Max(100000)
  pagina: number = 1;

  @IsOptional()
  @Transform(({ value }) => convertirNumero(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limite: number = 20;
}
