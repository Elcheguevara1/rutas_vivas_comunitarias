import {
  IsOptional,
  IsString,
  IsInt,
  IsIn,
  IsDateString,
  Matches,
  Min,
  Max,
} from 'class-validator';

import { Transform } from 'class-transformer';

export type EstadoReserva =
  | 'pendiente'
  | 'confirmada'
  | 'rechazada'
  | 'cancelada'
  | 'completada';

function convertirNumero(value: unknown): unknown {
  if (
    typeof value === 'string' &&
    value.trim() !== ''
  ) {
    return Number(value);
  }

  return value;
}

export class BuscarReservasDto {
  @IsOptional()
  @IsIn([
    'pendiente',
    'confirmada',
    'rechazada',
    'cancelada',
    'completada',
  ])
  estado?: EstadoReserva;

  @IsOptional()
  @IsString()
  @Matches(/^[1-9][0-9]{0,18}$/)
  id_experiencia?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[1-9][0-9]{0,18}$/)
  id_disponibilidad?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({
    strict: true,
    strictSeparator: true,
  })
  fecha_desde?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({
    strict: true,
    strictSeparator: true,
  })
  fecha_hasta?: string;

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