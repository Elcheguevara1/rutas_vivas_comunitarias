import { IsIn } from 'class-validator';

export type EstadoGestionReserva =
  | 'confirmada'
  | 'rechazada'
  | 'completada';

export class ActualizarEstadoReservaDto {
  @IsIn(
    [
      'confirmada',
      'rechazada',
      'completada',
    ],
    {
      message: 'El estado solicitado no es valido',
    },
  )
  estado!: EstadoGestionReserva;
}