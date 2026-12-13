import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  CalendarDays,
  Clock,
  Users,
  Minus,
  Plus,
  Ticket,
  CheckCircle,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

import {
  crearReserva,
} from '../../services/reservas.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

import {
  formatearPrecio,
  formatearFecha,
} from '../../utils/formatos'

export default function FormularioReserva({
  experiencia,
  disponibilidad,
  actualizarDisponibilidad,
}) {
  const {
    autenticado,
    rol,
    token,
  } = useAuth()

  const [seleccion, setSeleccion] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [observaciones, setObservaciones] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [reserva, setReserva] = useState(null)

  const horario = disponibilidad.find(
    (item) => item.id_disponibilidad === seleccion
  )

  const maximo = horario?.cupos_disponibles || 0

  const importe = Number(experiencia.precio) * cantidad

  async function manejarReserva(evento) {
    evento.preventDefault()

    if (cargando || reserva) return

    setError('')

    if (!autenticado || rol !== 'visitante') {
      setError('Debes iniciar sesion como visitante.')
      return
    }

    if (!horario) {
      setError('Selecciona una fecha y horario.')
      return
    }

    if (
      !Number.isInteger(cantidad) ||
      cantidad < 1 ||
      cantidad > maximo
    ) {
      setError('La cantidad de participantes no es valida.')
      return
    }

    setCargando(true)

    try {
      const respuesta = await crearReserva({
        id_disponibilidad: horario.id_disponibilidad,
        cantidad_personas: cantidad,
        observaciones: observaciones.trim(),
      }, token)

      setReserva(respuesta.reserva)

    } catch (error) {
      setError(obtenerMensajeError(error))

      if (error.response?.status === 409) {
        await actualizarDisponibilidad().catch(() => {})
      }

      return

    } finally {
      setCargando(false)
    }

    await actualizarDisponibilidad().catch(() => {})
  }

  return (
    <section className="rounded-2xl bg-white p-6 shadow-lg">

      <h2 className="text-2xl font-bold text-rutas-verde">
        Reserva tu experiencia
      </h2>

      <div className="mt-5 flex items-baseline gap-2">

        <span className="text-3xl font-bold text-rutas-verde">
          {formatearPrecio(experiencia.precio)}
        </span>

        <span className="text-sm text-gray-500">
          por persona
        </span>

      </div>

      {reserva ? (

        <div role="status" className="mt-6 rounded-xl bg-green-50 p-6 text-center">

          <CheckCircle
            size={50}
            className="mx-auto text-green-700"
          />

          <h3 className="mt-4 text-xl font-bold text-green-800">
            Solicitud registrada
          </h3>

          <p className="mt-3 text-green-800">
            Reserva N. {reserva.id_reserva}
          </p>

          <p className="mt-2 text-green-800">
            Total: {formatearPrecio(reserva.monto_total)}
          </p>

          <p className="mt-3 text-sm text-green-700">
            Tu reserva esta pendiente de confirmacion
            por el prestador.
          </p>

          <Link
            to="/turista/reservas"
            className="mt-5 block rounded-xl bg-rutas-verde px-5 py-3 font-bold text-white"
          >
            Ver mis reservas
          </Link>

        </div>

      ) : (

        <form onSubmit={manejarReserva} className="mt-6">

          <h3 className="flex items-center gap-2 font-bold text-rutas-verde">
            <CalendarDays size={20} />
            Fechas y horarios disponibles
          </h3>

          {disponibilidad.length === 0 ? (

            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              No existen horarios disponibles por el momento.
            </p>

          ) : (

            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto">

              {disponibilidad.map((item) => (

                <label
                  key={item.id_disponibilidad}
                  className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${
                    seleccion === item.id_disponibilidad
                      ? 'border-rutas-verde bg-green-50'
                      : 'border-gray-200'
                  }`}
                >

                  <input
                    type="radio"
                    name="disponibilidad"
                    value={item.id_disponibilidad}
                    checked={seleccion === item.id_disponibilidad}
                    disabled={cargando}
                    onChange={() => {
                      setSeleccion(item.id_disponibilidad)
                      setCantidad(1)
                      setError('')
                    }}
                    className="accent-green-800"
                  />

                  <div>

                    <p className="font-bold text-rutas-verde">
                      {formatearFecha(item.fecha)}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                      <Clock size={16} />
                      {item.hora_inicio} - {item.hora_fin}
                    </p>

                    <p className="mt-2 text-sm font-semibold text-green-700">
                      {item.cupos_disponibles} cupos disponibles
                    </p>

                  </div>

                </label>

              ))}

            </div>

          )}

          <div className="mt-6 flex items-center justify-between gap-3 border-y border-gray-200 py-5">

            <span className="flex items-center gap-2 font-semibold">
              <Users size={20} />
              Participantes
            </span>

            <div className="flex items-center gap-3">

              <button
                type="button"
                aria-label="Reducir participantes"
                disabled={cargando || cantidad <= 1}
                onClick={() => setCantidad(cantidad - 1)}
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <Minus size={18} />
              </button>

              <span className="font-bold">
                {cantidad}
              </span>

              <button
                type="button"
                aria-label="Aumentar participantes"
                disabled={cargando || cantidad >= maximo}
                onClick={() => setCantidad(cantidad + 1)}
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <Plus size={18} />
              </button>

            </div>

          </div>

          <label
            htmlFor="observaciones"
            className="mt-5 block text-sm font-semibold"
          >
            Observaciones (opcional)
          </label>

          <textarea
            id="observaciones"
            rows={3}
            maxLength={1000}
            disabled={cargando}
            value={observaciones}
            onChange={(evento) =>
              setObservaciones(evento.target.value)
            }
            placeholder="Informacion adicional para el prestador..."
            className="mt-2 w-full rounded-xl border border-gray-300 p-3 text-sm outline-none focus:border-rutas-verde"
          />

          <div className="mt-5 rounded-xl bg-rutas-crema p-5">

            <div className="flex justify-between text-sm">
              <span>Precio por persona</span>
              <span>{formatearPrecio(experiencia.precio)}</span>
            </div>

            <div className="mt-3 flex justify-between text-sm">
              <span>Participantes</span>
              <span>{cantidad}</span>
            </div>

            <div className="mt-4 flex justify-between border-t border-gray-300 pt-4 font-bold text-rutas-verde">
              <span>Total estimado</span>
              <span className="text-xl">
                {formatearPrecio(importe)}
              </span>
            </div>

          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-100 p-4 text-sm text-red-800">
              {error}
            </p>
          )}

          {!autenticado ? (

            <Link
              to="/login"
              className="mt-5 block rounded-xl bg-rutas-verde px-5 py-4 text-center font-bold text-white"
            >
              Inicia sesion para reservar
            </Link>

          ) : rol !== 'visitante' ? (

            <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              Solo las cuentas de visitante pueden realizar reservas.
            </p>

          ) : (

            <button
              type="submit"
              disabled={
                cargando ||
                !horario ||
                cantidad > maximo
              }
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-rutas-verde px-5 py-4 font-bold text-white disabled:opacity-40"
            >

              <Ticket size={21} />

              {cargando
                ? 'Registrando reserva...'
                : 'Solicitar reserva'}

            </button>

          )}

          <p className="mt-4 text-center text-xs text-gray-500">
            No se realizara ningun cobro en linea.
            La solicitud requiere confirmacion del prestador.
          </p>

        </form>

      )}

    </section>
  )
}
