
import {
  IsOptional,
  IsString,
  IsDateString,
  Matches,
  IsInt,
  Min,
  Max,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class BuscarDisponibilidadDto {
  @IsOptional()
  @IsString()
  @IsDateString({
    strict: true,
    strictSeparator: true,
  })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  fecha?: string;

  @IsOptional()
  @IsString()
  @IsDateString({
    strict: true,
    strictSeparator: true,
  })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  fecha_desde?: string;

  @IsOptional()
  @IsString()
  @IsDateString({
    strict: true,
    strictSeparator: true,
  })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  fecha_hasta?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' &&
    value.trim() !== ''
      ? Number(value)
      : value,
  )
  @IsInt()
  @Min(1)
  @Max(1000)
  personas?: number;
}
