import {
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  IsNumber,
  Min,
  Max,
  Matches,
  IsUrl,
  ValidateIf,
  IsDefined,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CrearPrestadorDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  nombre_comercial!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  categoria!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  direccion?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/)
  telefono_contacto?: string;

  @ValidateIf(
    (o) => o.latitud !== undefined || o.longitud !== undefined,
  )
  @IsDefined()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitud?: number;

  @ValidateIf(
    (o) => o.latitud !== undefined || o.longitud !== undefined,
  )
  @IsDefined()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitud?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
  })
  imagen_url?: string;
}