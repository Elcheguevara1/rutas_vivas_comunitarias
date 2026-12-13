
import { useEffect, useState } from 'react'

import {
  CalendarDays,
  Clock,
  Users,
  User,
  Check,
  X,
  Eye,
  CheckCircle,
  Ticket,
} from 'lucide-react'

import {
  formatearFecha,
  formatearPrecio,
} from '../../utils/formatos'

const estados = {
  pendiente: {
    titulo: 'Pendiente',
    clase: 'bg-amber-100 text-amber-800',
  },
  confirmada: {
    titulo: 'Confirmada',
    clase: 'bg-green-100 text-green-800',
  },
  rechazada: {
    titulo: 'Rechazada',
    clase: 'bg-red-100 text-red-800',
  },
  cancelada: {
    titulo: 'Cancelada',
    clase: 'bg-gray-200 text-gray-700',
  },
  completada: {
    titulo: 'Completada',
    clase: 'bg-blue-100 text-blue-800',
  },
}

export default function ReservaRecibidaCard({
  reserva,
  onVerDetalle,
  onCambiarEstado,
  procesando,
}) {
  const [ahora, setAhora] = useState(() => Date.now())

  useEffect(() => {
    const intervalo = setInterval(() => {
      setAhora(Date.now())
    }, 1000)

    return () => clearInterval(intervalo)
  }, [])

  const estado = estados[reserva.estado] || {
    titulo: reserva.estado,
    clase: 'bg-gray-100 text-gray-700',
  }

  const fecha = String(
    reserva.fecha_experiencia || ''
  ).slice(0, 10)

  const horaInicio = String(
    reserva.hora_inicio || ''
  ).slice(0, 5)

  const horaFin = String(
    reserva.hora_fin || ''
  ).slice(0, 5)

  const inicio = new Date(
    `${fecha}T${horaInicio}:00-05:00`
  ).getTime()

  const fin = new Date(
    `${fecha}T${horaFin}:00-05:00`
  ).getTime()

  const puedeConfirmar =
    reserva.estado === 'pendiente' &&
    Number.isFinite(inicio) &&
    inicio > ahora

  const puedeRechazar =
    reserva.estado === 'pendiente'

  const puedeCompletar =
    reserva.estado === 'confirmada' &&
    Number.isFinite(fin) &&
    fin <= ahora

  return (
    <article className="flex flex-col space-y-4 rounded-2xl bg-white p-6 shadow-sm">

      <div className="flex flex-wrap items-center justify-between gap-2">

        <span className="flex items-center gap-2 font-bold text-rutas-verde">
          <Ticket size={20} />
          Reserva #{reserva.id_reserva}
        </span>

        <span className={`rounded-full px-3 py-1 text-xs font-bold ${estado.clase}`}>
          {estado.titulo}
        </span>

      </div>

      <h2 className="text-xl font-bold text-rutas-verde">
        {reserva.experiencia}
      </h2>

      <div className="space-y-3 border-y py-4 text-sm text-gray-600">

        <p className="flex items-center gap-3">
          <User size={18} className="text-rutas-terracota" />
          {reserva.nombres} {reserva.apellidos}
        </p>

        <p className="flex items-center gap-3">
          <CalendarDays size={18} className="text-rutas-terracota" />
          {formatearFecha(reserva.fecha_experiencia)}
        </p>

        <p className="flex items-center gap-3">
          <Clock size={18} className="text-rutas-terracota" />
          {horaInicio} - {horaFin}
        </p>

        <p className="flex items-center gap-3">
          <Users size={18} className="text-rutas-terracota" />
          {reserva.cantidad_personas} persona(s)
        </p>

      </div>

      <div className="flex items-center justify-between rounded-xl bg-rutas-crema p-4">

        <span className="text-sm text-gray-600">
          Importe de reserva
        </span>

        <span className="text-2xl font-bold text-rutas-verde">
          {formatearPrecio(reserva.monto_total)}
        </span>

      </div>

      {reserva.observaciones && (
        <div className="rounded-xl bg-gray-50 p-3 text-sm">

          <p className="mb-1 font-semibold">
            Observaciones
          </p>

          <p className="break-words text-gray-600">
            {reserva.observaciones}
          </p>

        </div>
      )}

      <div className="mt-auto space-y-3">

        <button
          type="button"
          disabled={procesando}
          onClick={() => onVerDetalle(reserva.id_reserva)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rutas-verde px-4 py-3 font-semibold text-rutas-verde disabled:opacity-50"
        >
          <Eye size={18} />
          Ver detalle
        </button>

        {reserva.estado === 'pendiente' && (
          <div className="grid gap-2 sm:grid-cols-2">

            <button
              type="button"
              disabled={procesando || !puedeConfirmar}
              onClick={() =>
                onCambiarEstado(reserva, 'confirmada')
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-rutas-verde px-4 py-3 font-semibold text-white disabled:opacity-50"
            >
              <Check size={18} />
              Confirmar
            </button>

            <button
              type="button"
              disabled={procesando || !puedeRechazar}
              onClick={() =>
                onCambiarEstado(reserva, 'rechazada')
              }
              className="flex items-center justify-center gap-2 rounded-xl border border-red-300 px-4 py-3 font-semibold text-red-700 disabled:opacity-50"
            >
              <X size={18} />
              Rechazar
            </button>

          </div>
        )}

        {reserva.estado === 'pendiente' &&
          !puedeConfirmar && (
            <p className="text-xs text-amber-700">
              El horario ya no permite confirmar la reserva.
            </p>
          )}

        {reserva.estado === 'confirmada' && (
          <>
            <button
              type="button"
              disabled={procesando || !puedeCompletar}
              onClick={() =>
                onCambiarEstado(reserva, 'completada')
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white disabled:opacity-50"
            >
              <CheckCircle size={18} />
              Marcar como completada
            </button>

            {!puedeCompletar && (
              <p className="text-xs text-gray-500">
                Podras completar la reserva cuando termine
                el horario de la experiencia.
              </p>
            )}
          </>
        )}

      </div>

    </article>
  )
}
