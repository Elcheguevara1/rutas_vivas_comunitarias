
import { X, Ticket } from 'lucide-react'

import {
  formatearFecha,
  formatearPrecio,
} from '../../utils/formatos'

export default function ReservaDetalle({
  reserva,
  onCerrar,
}) {
  if (!reserva) return null

  const campos = [
    ['Codigo de reserva', `#${reserva.id_reserva}`],
    ['Turista', `${reserva.nombres || ''} ${reserva.apellidos || ''}`],
    ['Experiencia', reserva.experiencia],
    ['Prestador', reserva.prestador],
    ['Fecha', formatearFecha(reserva.fecha_experiencia)],
    ['Hora de inicio', reserva.hora_inicio],
    ['Hora de fin', reserva.hora_fin],
    ['Cantidad de personas', reserva.cantidad_personas],
    ['Precio unitario', formatearPrecio(reserva.precio_unitario)],
    ['Importe total', formatearPrecio(reserva.monto_total)],
    ['Estado', reserva.estado],
    ['Observaciones', reserva.observaciones || 'Sin observaciones'],
  ]

  return (
    <section
      aria-labelledby="titulo-detalle-reserva"
      className="rounded-2xl border border-rutas-verde bg-white p-6 shadow-sm"
    >

      <div className="mb-5 flex items-center justify-between">

        <h2
          id="titulo-detalle-reserva"
          className="flex items-center gap-2 text-xl font-bold text-rutas-verde"
        >
          <Ticket size={24} />
          Detalle de reserva
        </h2>

        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar detalle"
          className="rounded-full bg-gray-100 p-2 text-gray-600"
        >
          <X size={22} />
        </button>

      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

        {campos.map(([titulo, valor]) => (
          <div
            key={titulo}
            className="rounded-xl bg-rutas-crema p-4"
          >

            <p className="text-sm text-gray-500">
              {titulo}
            </p>

            <p className="mt-1 break-words font-semibold text-rutas-verde">
              {valor ?? 'No disponible'}
            </p>

          </div>
        ))}

      </div>

      <p className="mt-5 text-xs text-gray-500">
        El importe de la reserva no representa un pago
        confirmado por el sistema.
      </p>

      <button
        type="button"
        onClick={onCerrar}
        className="mt-5 w-full rounded-xl bg-rutas-verde px-5 py-3 font-semibold text-white"
      >
        Cerrar detalle
      </button>

    </section>
  )
}
