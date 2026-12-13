import { useState } from 'react'
import { CalendarDays, Save, AlertCircle } from 'lucide-react'
import { obtenerMensajeError } from '../../services/auth.service'

function fechaActualLima() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const obtener = (tipo) =>
    partes.find((parte) => parte.type === tipo)?.value

  return `${obtener('year')}-${obtener('month')}-${obtener('day')}`
}

const claseCampo =
  'w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rutas-verde'

export default function DisponibilidadForm({
  horario,
  onGuardar,
  onCancelar,
}) {
  const [datos, setDatos] = useState({
    fecha: horario?.fecha || '',
    hora_inicio: horario?.hora_inicio?.slice(0, 5) || '09:00',
    hora_fin: horario?.hora_fin?.slice(0, 5) || '11:30',
    cupos_totales: horario?.cupos_totales ?? 10,
  })

  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const comprometidos = Number(
    horario?.cupos_comprometidos || 0
  )

  const bloquearHorario = Boolean(
    horario?.tiene_reservas || horario?.vencido
  )

  function actualizarCampo(evento) {
    const { name, value } = evento.target

    setDatos((anterior) => ({
      ...anterior,
      [name]: value,
    }))

    setError('')
  }

  async function guardar(evento) {
    evento.preventDefault()

    if (guardando) return

    setError('')

    const capacidad = Number(datos.cupos_totales)

    if (
      !Number.isInteger(capacidad) ||
      capacidad < 1 ||
      capacidad > 1000
    ) {
      setError('La capacidad debe estar entre 1 y 1000 personas.')
      return
    }

    if (capacidad < comprometidos) {
      setError(
        `La capacidad no puede ser menor a ${comprometidos} cupos comprometidos.`
      )
      return
    }

    const payload = {}

    if (!horario || capacidad !== Number(horario.cupos_totales)) {
      payload.cupos_totales = capacidad
    }

    if (!bloquearHorario) {
      const cambioHorario =
        !horario ||
        datos.fecha !== horario.fecha ||
        datos.hora_inicio !== horario.hora_inicio.slice(0, 5) ||
        datos.hora_fin !== horario.hora_fin.slice(0, 5)

      if (cambioHorario) {
        const inicio = new Date(
          `${datos.fecha}T${datos.hora_inicio}:00-05:00`
        )

        if (
          !datos.fecha ||
          !Number.isFinite(inicio.getTime()) ||
          inicio.getTime() <= Date.now()
        ) {
          setError('Selecciona una fecha y hora futura.')
          return
        }

        if (datos.hora_fin <= datos.hora_inicio) {
          setError('La hora de fin debe ser posterior a la de inicio.')
          return
        }

        payload.fecha = datos.fecha
        payload.hora_inicio = datos.hora_inicio
        payload.hora_fin = datos.hora_fin
      }
    }

    if (Object.keys(payload).length === 0) {
      setError('No hay cambios para guardar.')
      return
    }

    setGuardando(true)

    try {
      await onGuardar(payload)
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form
      onSubmit={guardar}
      className="space-y-5 rounded-2xl bg-white p-6 shadow-sm"
    >
      <h2 className="flex items-center gap-2 text-xl font-bold text-rutas-verde">
        <CalendarDays size={22} />
        {horario ? 'Editar horario' : 'Registrar nuevo horario'}
      </h2>

      {bloquearHorario && (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          La fecha y las horas estan bloqueadas porque el horario
          tiene reservas asociadas o ya ha comenzado.
        </div>
      )}

      <div>
        <label htmlFor="fecha" className="mb-2 block font-semibold">
          Fecha de la experiencia
        </label>

        <input
          id="fecha"
          name="fecha"
          type="date"
          min={bloquearHorario ? undefined : fechaActualLima()}
          value={datos.fecha}
          onChange={actualizarCampo}
          disabled={bloquearHorario || guardando}
          required
          className={claseCampo}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="hora_inicio" className="mb-2 block font-semibold">
            Hora de inicio
          </label>

          <input
            id="hora_inicio"
            name="hora_inicio"
            type="time"
            value={datos.hora_inicio}
            onChange={actualizarCampo}
            disabled={bloquearHorario || guardando}
            required
            className={claseCampo}
          />
        </div>

        <div>
          <label htmlFor="hora_fin" className="mb-2 block font-semibold">
            Hora de fin
          </label>

          <input
            id="hora_fin"
            name="hora_fin"
            type="time"
            value={datos.hora_fin}
            onChange={actualizarCampo}
            disabled={bloquearHorario || guardando}
            required
            className={claseCampo}
          />
        </div>
      </div>

      <div>
        <label htmlFor="cupos_totales" className="mb-2 block font-semibold">
          Capacidad maxima
        </label>

        <input
          id="cupos_totales"
          name="cupos_totales"
          type="number"
          min={Math.max(1, comprometidos)}
          max="1000"
          step="1"
          value={datos.cupos_totales}
          onChange={actualizarCampo}
          disabled={guardando}
          required
          className={claseCampo}
        />

        {horario && (
          <p className="mt-2 text-sm text-gray-500">
            Cupos comprometidos: {comprometidos}
          </p>
        )}
      </div>

      <p className="text-xs text-gray-500">
        Zona horaria: America/Lima (UTC-5).
      </p>

      {error && (
        <div role="alert" className="flex gap-2 rounded-xl bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onCancelar}
          disabled={guardando}
          className="rounded-xl border px-5 py-3 font-semibold text-gray-600"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={guardando}
          className="flex items-center gap-2 rounded-xl bg-rutas-verde px-5 py-3 font-bold text-white disabled:opacity-50"
        >
          <Save size={18} />

          {guardando
            ? 'Guardando...'
            : horario
              ? 'Guardar cambios'
              : 'Registrar horario'}
        </button>
      </div>
    </form>
  )
}
