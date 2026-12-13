import { useEffect, useState } from 'react'

import {
  CalendarDays,
  Clock,
  Users,
  Store,
} from 'lucide-react'

import {
  formatearPrecio,
  formatearFecha,
} from '../../utils/formatos'

const estados = {
  pendiente: 'bg-amber-100 text-amber-800',
  confirmada: 'bg-green-100 text-green-800',
  rechazada: 'bg-red-100 text-red-800',
  cancelada: 'bg-gray-200 text-gray-700',
  completada: 'bg-blue-100 text-blue-800',
}

export default function ReservaCard({
  reserva,
  onCancelar,
  procesando,
}) {
  const [horaActual, setHoraActual] = useState(
    () => Date.now()
  )

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      setHoraActual(Date.now())
    }, 1000)

    return () => {
      window.clearInterval(intervalo)
    }
  }, [])

  const fechaInicio = new Date(
    `${String(reserva.fecha_experiencia ?? "").trim().slice(0, 10)}T${String(reserva.hora_inicio ?? "").trim().slice(0, 5)}:00-05:00`
  )

  const puedeCancelar =
    ['pendiente', 'confirmada'].includes(reserva.estado) &&
    fechaInicio.getTime() > horaActual

  return (
    <article className="rounded-2xl bg-white p-6 shadow-sm">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <p className="text-sm font-semibold text-gray-500">
          Reserva N. {reserva.id_reserva}
        </p>

        <span className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${
          estados[reserva.estado] || estados.cancelada
        }`}>
          {reserva.estado}
        </span>

      </div>

      <h3 className="mt-4 text-xl font-bold text-rutas-verde">
        {reserva.experiencia}
      </h3>

      <div className="mt-5 space-y-3 text-sm text-gray-600">

        <p className="flex items-center gap-2">
          <Store size={18} />
          {reserva.prestador}
        </p>

        <p className="flex items-center gap-2">
          <CalendarDays size={18} />
          {formatearFecha(reserva.fecha_experiencia)}
        </p>

        <p className="flex items-center gap-2">
          <Clock size={18} />
          {reserva.hora_inicio} - {reserva.hora_fin}
        </p>

        <p className="flex items-center gap-2">
          <Users size={18} />
          {reserva.cantidad_personas} participantes
        </p>

      </div>

      <div className="mt-5 border-t border-gray-200 pt-5">

        <p className="text-sm text-gray-500">
          Importe total
        </p>

        <p className="text-2xl font-bold text-rutas-verde">
          {formatearPrecio(reserva.monto_total)}
        </p>

      </div>

      {puedeCancelar && (
        <button
          type="button"
          disabled={procesando}
          onClick={() => onCancelar(reserva.id_reserva)}
          className="mt-5 w-full rounded-xl border border-red-300 px-5 py-3 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40"
        >
          {procesando
            ? 'Procesando...'
            : 'Cancelar reserva'}
        </button>
      )}

    </article>
  )
}


