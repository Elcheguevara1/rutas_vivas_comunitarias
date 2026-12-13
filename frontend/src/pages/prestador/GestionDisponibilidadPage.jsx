import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Users,
  Ticket,
  Plus,
  RefreshCw,
  AlertCircle,
  Clock,
} from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import DisponibilidadForm from '../../components/prestador/DisponibilidadForm'
import DisponibilidadCard from '../../components/prestador/DisponibilidadCard'

import useAuth from '../../hooks/useAuth'

import {
  obtenerMisExperiencias,
} from '../../services/prestador.service'

import {
  obtenerDisponibilidadGestion,
  crearDisponibilidad,
  actualizarDisponibilidad,
  cambiarEstadoDisponibilidad,
} from '../../services/disponibilidad.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

const filtros = [
  ['todos', 'Todos'],
  ['reservables', 'Reservables'],
  ['activos', 'Activos'],
  ['inactivos', 'Inactivos'],
  ['vencidos', 'Vencidos'],
  ['agotados', 'Agotados'],
]

function Indicador({ titulo, valor, icono }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-3 text-rutas-terracota">
        {icono}
      </div>
      <p className="text-sm text-gray-500">{titulo}</p>
      <p className="mt-1 text-3xl font-bold text-rutas-verde">
        {valor}
      </p>
    </div>
  )
}

function GestionHorarios({ idExperiencia, token }) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [revision, setRevision] = useState(0)
  const [filtro, setFiltro] = useState('todos')
  const [formulario, setFormulario] = useState(null)
  const [procesando, setProcesando] = useState(false)

  useEffect(() => {
    let vigente = true

    Promise.resolve().then(async () => {
      if (!vigente) return

      setCargando(true)
      setError('')

      try {
        const respuesta =
          await obtenerDisponibilidadGestion(
            idExperiencia,
            token
          )

        if (vigente) {
          setDatos(respuesta)
        }
      } catch (err) {
        if (vigente) {
          setDatos(null)
          setError(obtenerMensajeError(err))
        }
      } finally {
        if (vigente) {
          setCargando(false)
        }
      }
    })

    return () => {
      vigente = false
    }
  }, [idExperiencia, token, revision])

  async function guardarHorario(payload) {
    setProcesando(true)
    setMensaje('')
    setError('')

    try {
      const respuesta = formulario?.horario
        ? await actualizarDisponibilidad(
            formulario.horario.id_disponibilidad,
            payload,
            token
          )
        : await crearDisponibilidad(
            idExperiencia,
            payload,
            token
          )

      setMensaje(
        respuesta.mensaje || 'Horario guardado correctamente.'
      )

      setFormulario(null)
      setRevision((valor) => valor + 1)
    } finally {
      setProcesando(false)
    }
  }

  async function cambiarEstado(horario) {
    const nuevoEstado = !horario.activo

    const confirmar = window.confirm(
      nuevoEstado
        ? 'Deseas reactivar este horario?'
        : 'Deseas desactivar este horario? Las reservas existentes se conservaran.'
    )

    if (!confirmar) return

    setProcesando(true)
    setError('')
    setMensaje('')

    try {
      const respuesta =
        await cambiarEstadoDisponibilidad(
          horario.id_disponibilidad,
          nuevoEstado,
          token
        )

      setMensaje(
        respuesta.mensaje || 'Estado actualizado correctamente.'
      )

      setRevision((valor) => valor + 1)
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setProcesando(false)
    }
  }

  const indicadores = datos?.indicadores || {}

  const horarios = (datos?.disponibilidad || []).filter(
    (horario) => {
      switch (filtro) {
        case 'reservables':
          return horario.reservable
        case 'activos':
          return horario.activo
        case 'inactivos':
          return !horario.activo
        case 'vencidos':
          return horario.vencido
        case 'agotados':
          return Number(horario.cupos_disponibles) === 0
        default:
          return true
      }
    }
  )

  return (
    <section className="space-y-6">

      {mensaje && (
        <div role="status" className="rounded-xl bg-green-100 p-4 text-green-800">
          {mensaje}
        </div>
      )}

      {error && (
        <div role="alert" className="flex gap-2 rounded-xl bg-red-100 p-4 text-red-800">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {cargando ? (
        <div className="rounded-2xl bg-white p-10 text-center">
          Cargando disponibilidad...
        </div>
      ) : datos ? (
        <>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-rutas-verde">
              {datos.experiencia.titulo}
            </h2>

            <p className="mt-2 text-gray-600">
              {datos.experiencia.nombre_comercial}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Zona horaria: {datos.zona_horaria}
            </p>

            {!datos.experiencia.activo && (
              <p className="mt-4 rounded-xl bg-amber-100 p-3 text-amber-800">
                Esta experiencia esta inactiva.
                No puedes registrar ni reactivar horarios.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Indicador
              titulo="Horarios registrados"
              valor={indicadores.horarios_totales ?? 0}
              icono={<CalendarDays size={25} />}
            />

            <Indicador
              titulo="Capacidad total"
              valor={indicadores.capacidad_total ?? 0}
              icono={<Users size={25} />}
            />

            <Indicador
              titulo="Cupos reservables"
              valor={indicadores.cupos_reservables ?? 0}
              icono={<Ticket size={25} />}
            />

            <Indicador
              titulo="Cupos comprometidos"
              valor={indicadores.cupos_comprometidos ?? 0}
              icono={<Clock size={25} />}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 text-center sm:grid-cols-4">
            {[
              ['Activos', indicadores.horarios_activos],
              ['Inactivos', indicadores.horarios_inactivos],
              ['Vencidos', indicadores.horarios_vencidos],
              ['Reservables', indicadores.horarios_reservables],
            ].map(([titulo, valor]) => (
              <div key={titulo}>
                <p className="text-2xl font-bold text-rutas-verde">
                  {valor ?? 0}
                </p>
                <p className="text-sm text-gray-500">
                  {titulo}
                </p>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-500">
            La capacidad total y los cupos comprometidos incluyen
            los horarios historicos. Los cupos reservables
            corresponden a horarios habilitados para nuevas reservas.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={
                procesando ||
                Boolean(formulario) ||
                !datos.experiencia.activo
              }
              onClick={() => setFormulario({ horario: null })}
              className="flex items-center gap-2 rounded-xl bg-rutas-verde px-5 py-3 font-bold text-white disabled:opacity-50"
            >
              <Plus size={20} />
              Nuevo horario
            </button>

            <button
              type="button"
              disabled={procesando || Boolean(formulario)}
              onClick={() => setRevision((valor) => valor + 1)}
              className="flex items-center gap-2 rounded-xl border border-rutas-verde px-5 py-3 font-semibold text-rutas-verde disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Actualizar
            </button>
          </div>

          {formulario && (
            <DisponibilidadForm
              key={
                formulario.horario?.id_disponibilidad || 'nuevo'
              }
              horario={formulario.horario}
              onGuardar={guardarHorario}
              onCancelar={() => setFormulario(null)}
            />
          )}

          <div>
            <h2 className="mb-4 text-2xl font-bold text-rutas-verde">
              Horarios registrados
            </h2>

            <div className="mb-5 flex flex-wrap gap-2">
              {filtros.map(([valor, titulo]) => (
                <button
                  key={valor}
                  type="button"
                  onClick={() => setFiltro(valor)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${
                    filtro === valor
                      ? 'bg-rutas-verde text-white'
                      : 'border bg-white text-gray-600'
                  }`}
                >
                  {titulo}
                </button>
              ))}
            </div>

            {horarios.length === 0 ? (
              <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
                No existen horarios para este filtro.
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {horarios.map((horario) => (
                  <DisponibilidadCard
                    key={horario.id_disponibilidad}
                    horario={horario}
                    procesando={
                      procesando || Boolean(formulario)
                    }
                    onEditar={(seleccionado) =>
                      setFormulario({ horario: seleccionado })
                    }
                    onCambiarEstado={cambiarEstado}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setRevision((valor) => valor + 1)}
          className="rounded-xl bg-rutas-verde px-5 py-3 text-white"
        >
          Reintentar consulta
        </button>
      )}

    </section>
  )
}

export default function GestionDisponibilidadPage() {
  const { token } = useAuth()
  const [parametros, setParametros] = useSearchParams()

  const [experiencias, setExperiencias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    Promise.resolve().then(async () => {
      if (!vigente) return

      setCargando(true)
      setError('')

      try {
        const respuesta =
          await obtenerMisExperiencias(token)

        if (vigente) {
          setExperiencias(respuesta.experiencias || [])
        }
      } catch (err) {
        if (vigente) {
          setError(obtenerMensajeError(err))
        }
      } finally {
        if (vigente) {
          setCargando(false)
        }
      }
    })

    return () => {
      vigente = false
    }
  }, [token])

  const idSolicitado = parametros.get('experiencia')

  const seleccionada =
    experiencias.find(
      (experiencia) =>
        String(experiencia.id_experiencia) === idSolicitado
    ) || experiencias[0]

  const idSeleccionado = seleccionada
    ? String(seleccionada.id_experiencia)
    : ''

  return (
    <div className="flex min-h-screen flex-col bg-rutas-crema">

      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8">

        <Link
          to="/prestador"
          className="inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={18} />
          Volver a mi panel
        </Link>

        <header>
          <h1 className="text-3xl font-bold text-rutas-verde sm:text-4xl">
            Gestion de disponibilidad
          </h1>

          <p className="mt-2 text-gray-600">
            Administra las fechas, horarios y cupos de tus
            experiencias turisticas.
          </p>
        </header>

        {error && (
          <div role="alert" className="rounded-xl bg-red-100 p-4 text-red-800">
            {error}
          </div>
        )}

        {cargando ? (
          <p>Cargando tus experiencias...</p>
        ) : experiencias.length > 0 ? (
          <>
            <div className="rounded-2xl bg-white p-5 shadow-sm">

              <label
                htmlFor="experiencia"
                className="mb-3 block font-bold text-rutas-verde"
              >
                Seleccionar experiencia
              </label>

              <select
                id="experiencia"
                value={idSeleccionado}
                onChange={(evento) => {
                  setParametros({
                    experiencia: evento.target.value,
                  })
                }}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3"
              >
                {experiencias.map((experiencia) => (
                  <option
                    key={experiencia.id_experiencia}
                    value={experiencia.id_experiencia}
                  >
                    {experiencia.titulo}
                    {!experiencia.activo ? ' (Inactiva)' : ''}
                  </option>
                ))}
              </select>

            </div>

            <GestionHorarios
              key={idSeleccionado}
              idExperiencia={idSeleccionado}
              token={token}
            />
          </>
        ) : !error ? (
          <div className="rounded-2xl bg-white p-8 text-center">
            <p className="mb-4 text-gray-600">
              Primero debes registrar una experiencia turistica.
            </p>

            <Link
              to="/prestador/experiencias/nueva"
              className="inline-block rounded-xl bg-rutas-verde px-5 py-3 font-bold text-white"
            >
              Crear experiencia
            </Link>
          </div>
        ) : null}

      </main>

      <Footer />

    </div>
  )
}
