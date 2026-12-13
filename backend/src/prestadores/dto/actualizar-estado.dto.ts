import { IsIn } from 'class-validator';

export type EstadoPrestador =
  | 'pendiente'
  | 'aprobado'
  | 'rechazado'
  | 'suspendido';

export class ActualizarEstadoDto {
  @IsIn([
    'pendiente',
    'aprobado',
    'rechazado',
    'suspendido',
  ])
  estado!: EstadoPrestador;
}