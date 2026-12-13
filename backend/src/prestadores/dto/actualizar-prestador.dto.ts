
import { Transform } from 'class-transformer';

import {
  IsString,
  IsNumber,
  IsUrl,
  MinLength,
  MaxLength,
  Matches,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';

export class ActualizarPrestadorDto {
  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  nombre_comercial?: string;

  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(2000)
  descripcion?: string;

  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  categoria?: string;

  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(255)
  direccion?: string;

  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Matches(/^(\+?[0-9]{7,15})?$/, {
    message: 'El telefono de contacto no es valido',
  })
  telefono_contacto?: string;

  @ValidateIf(
    (obj, value) =>
      value !== undefined || obj.longitud !== undefined,
  )
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitud?: number;

  @ValidateIf(
    (obj, value) =>
      value !== undefined || obj.latitud !== undefined,
  )
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitud?: number;

  @ValidateIf(
    (_, value) =>
      value !== undefined && value !== '',
  )
  @IsString()
  @MaxLength(2048)
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
  })
  imagen_url?: string;
}
