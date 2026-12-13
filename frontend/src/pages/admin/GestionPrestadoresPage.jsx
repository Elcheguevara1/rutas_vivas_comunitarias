import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Store,
  Clock,
  CheckCircle,
  XCircle,
  Ban,
  Search,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'

import IndicadorAdminCard from '../../components/admin/IndicadorAdminCard'
import PrestadorGestionCard from '../../components/admin/PrestadorGestionCard'

import useAuth from '../../hooks/useAuth'

import {
  obtenerPrestadoresAdmin,
  actualizarEstadoPrestador,
} from '../../services/admin.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

const filtros = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'pendiente', etiqueta: 'Pendientes' },
  { valor: 'aprobado', etiqueta: 'Aprobados' },
  { valor: 'rechazado', etiqueta: 'Rechazados' },
  { valor: 'suspendido', etiqueta: 'Suspendidos' },
]

const acciones = {
  aprobado: 'aprobar',
  rechazado: 'rechazar',
  suspendido: 'suspender',
  pendiente: 'volver a evaluar',
}

function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export default function GestionPrestadoresPage() {
  const { token } = useAuth()

  const [prestadores, setPrestadores] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let activo = true

    async function cargarPrestadores() {
      try {
        const respuesta = await obtenerPrestadoresAdmin(token)

        if (!Array.isArray(respuesta.prestadores)) {
          throw new Error('Respuesta administrativa no valida')
        }

        if (activo) {
          setPrestadores(respuesta.prestadores)
        }
      } catch (err) {
        if (activo) {
          setError(obtenerMensajeError(err))
          setPrestadores([])
        }
      } finally {
        if (activo) {
          setCargando(false)
        }
      }
    }

    cargarPrestadores()

    return () => {
      activo = false
    }
  }, [token, revision])

  function actualizarListado() {
    setCargando(true)
    setError('')
    setRevision((valor) => valor + 1)
  }

  async function cambiarEstado(prestador, nuevoEstado) {
    if (procesando || cargando) return

    const accion = acciones[nuevoEstado]

    const confirmar = window.confirm(
      `Deseas ${accion} el emprendimiento "${prestador.nombre_comercial}"?`
    )

    if (!confirmar) return

    setProcesando(true)
    setError('')
    setMensaje('')

    try {
      await actualizarEstadoPrestador(
        prestador.id_prestador,
        nuevoEstado,
        token
      )

      setMensaje(
        `Estado actualizado correctamente: ${prestador.nombre_comercial} ahora esta ${nuevoEstado}.`
      )

      actualizarListado()
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setProcesando(false)
    }
  }

  const indicadores = [
    {
      titulo: 'Total de prestadores',
      valor: prestadores.length,
      icono: Store,
    },
    {
      titulo: 'Pendientes',
      valor: prestadores.filter(
        (p) => p.estado === 'pendiente'
      ).length,
      icono: Clock,
      color: 'text-amber-600',
    },
    {
      titulo: 'Aprobados',
      valor: prestadores.filter(
        (p) => p.estado === 'aprobado'
      ).length,
      icono: CheckCircle,
      color: 'text-green-700',
    },
    {
      titulo: 'Rechazados',
      valor: prestadores.filter(
        (p) => p.estado === 'rechazado'
      ).length,
      icono: XCircle,
      color: 'text-red-600',
    },
    {
      titulo: 'Suspendidos',
      valor: prestadores.filter(
        (p) => p.estado === 'suspendido'
      ).length,
      icono: Ban,
      color: 'text-gray-600',
    },
  ]

  const textoBusqueda = normalizar(busqueda.trim())

  const prestadoresFiltrados = prestadores
    .filter((prestador) => {
      const coincideEstado =
        filtro === 'todos' ||
        prestador.estado === filtro

      const texto = normalizar([
        prestador.nombre_comercial,
        prestador.categoria,
        prestador.nombres,
        prestador.apellidos,
        prestador.correo,
        prestador.direccion,
      ].join(' '))

      return coincideEstado && texto.includes(textoBusqueda)
    })
    .sort((a, b) => {
      const prioridadA = a.estado === 'pendiente' ? 0 : 1
      const prioridadB = b.estado === 'pendiente' ? 0 : 1

      return prioridadA - prioridadB
    })

  return (
    <div className="flex min-h-screen flex-col bg-rutas-crema">

      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">

        <Link
          to="/admin"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={18} />
          Volver al panel administrativo
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>

            <span className="inline-flex items-center gap-2 rounded-full bg-rutas-dorado/30 px-4 py-2 text-xs font-bold text-rutas-verde">
              <ShieldCheck size={16} />
              Administracion del sistema
            </span>

            <h1 className="mt-4 text-3xl font-bold text-rutas-verde sm:text-4xl">
              Gestion de prestadores
            </h1>

            <p className="mt-3 text-gray-600">
              Evalua y administra los emprendimientos
              turisticos registrados en la plataforma.
            </p>

          </div>

          <button
            type="button"
            onClick={actualizarListado}
            disabled={cargando || procesando}
            className="flex items-center gap-2 rounded-xl border border-rutas-verde px-4 py-3 text-sm font-semibold text-rutas-verde disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={cargando ? 'animate-spin' : ''}
            />
            Actualizar
          </button>

        </div>

        <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">

          {indicadores.map((indicador) => (
            <IndicadorAdminCard
              key={indicador.titulo}
              {...indicador}
              valor={cargando || error ? '-' : indicador.valor}
            />
          ))}

        </section>

        <section className="mb-6 rounded-2xl bg-white p-5 shadow-sm">

          <div className="relative">

            <Search
              size={20}
              className="absolute left-4 top-3.5 text-gray-400"
            />

            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar por nombre, categoria o correo..."
              aria-label="Buscar prestadores"
              className="w-full rounded-xl border border-gray-300 py-3 pl-12 pr-4 outline-none focus:border-rutas-verde"
            />

          </div>

          <div className="mt-4 flex flex-wrap gap-2">

            {filtros.map((opcion) => (
              <button
                key={opcion.valor}
                type="button"
                onClick={() => setFiltro(opcion.valor)}
                aria-pressed={filtro === opcion.valor}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  filtro === opcion.valor
                    ? 'bg-rutas-verde text-white'
                    : 'bg-rutas-crema text-rutas-verde'
                }`}
              >
                {opcion.etiqueta}
              </button>
            ))}

          </div>

        </section>

        {mensaje && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl bg-green-50 p-4 text-green-800"
          >
            <CheckCircle size={22} />
            {mensaje}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700"
          >
            <AlertCircle size={22} />
            {error}
          </div>
        )}

        {cargando ? (

          <div className="rounded-2xl bg-white p-12 text-center text-rutas-verde">
            Cargando emprendimientos...
          </div>

        ) : prestadoresFiltrados.length === 0 ? (

          <div className="rounded-2xl bg-white p-12 text-center">

            <Store
              size={48}
              className="mx-auto text-gray-400"
            />

            <h2 className="mt-4 text-xl font-bold text-rutas-verde">
              No se encontraron emprendimientos
            </h2>

            <p className="mt-2 text-gray-500">
              Prueba con otro filtro o termino de busqueda.
            </p>

          </div>

        ) : (

          <>
            <p className="mb-4 text-sm text-gray-600">
              Mostrando {prestadoresFiltrados.length} de {prestadores.length} emprendimientos.
            </p>

            <section className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">

              {prestadoresFiltrados.map((prestador) => (
                <PrestadorGestionCard
                  key={prestador.id_prestador}
                  prestador={prestador}
                  onCambiarEstado={cambiarEstado}
                  procesando={procesando}
                />
              ))}

            </section>
          </>

        )}

      </main>

      <Footer />

    </div>
  )
}
