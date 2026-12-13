import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ArrowLeft, Search, Compass } from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import ExperienciaGestionCard from '../../components/prestador/ExperienciaGestionCard'

import useAuth from '../../hooks/useAuth'

import {
  obtenerMisExperiencias,
  cambiarEstadoExperiencia,
} from '../../services/prestador.service'

import { obtenerMensajeError } from '../../services/auth.service'

function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export default function MisExperienciasPage() {
  const { token } = useAuth()

  const [experiencias, setExperiencias] = useState([])
  const [prestador, setPrestador] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('todas')
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let activo = true

    async function cargar() {
      try {
        const respuesta = await obtenerMisExperiencias(token)

        if (activo) {
          setExperiencias(respuesta.experiencias)
          setPrestador(respuesta.prestador)
        }
      } catch (err) {
        if (activo) {
          setError(obtenerMensajeError(err))
          setExperiencias([])
        }
      } finally {
        if (activo) setCargando(false)
      }
    }

    cargar()

    return () => {
      activo = false
    }
  }, [token, revision])

  async function cambiarEstado(experiencia) {
    if (procesando || cargando) return

    const nuevoEstado = !experiencia.activo

    const confirmar = window.confirm(
      `Deseas ${nuevoEstado ? 'publicar' : 'desactivar'} esta experiencia?`
    )

    if (!confirmar) return

    setProcesando(true)
    setError('')
    setMensaje('')

    try {
      const respuesta = await cambiarEstadoExperiencia(
        experiencia.id_experiencia,
        nuevoEstado,
        token
      )

      setMensaje(respuesta.mensaje)
      setCargando(true)
      setRevision((valor) => valor + 1)
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setProcesando(false)
    }
  }

  const activas = experiencias.filter((item) => item.activo).length
  const inactivas = experiencias.length - activas

  const filtradas = experiencias.filter((item) => {
    const coincideEstado =
      filtro === 'todas' ||
      (filtro === 'activas' && item.activo) ||
      (filtro === 'inactivas' && !item.activo)

    const texto = normalizar(
      `${item.titulo} ${item.descripcion} ${item.categoria || ''}`
    )

    return coincideEstado &&
      texto.includes(normalizar(busqueda.trim()))
  })

  return (
    <div className="flex min-h-screen flex-col bg-rutas-crema">

      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">

        <Link
          to="/prestador"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={18} />
          Volver a mi panel
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl font-bold text-rutas-verde">
              Mis experiencias
            </h1>

            <p className="mt-2 text-gray-600">
              {prestador?.nombre_comercial || 'Administra tus servicios turisticos.'}
            </p>
          </div>

          <Link
            to="/prestador/experiencias/nueva"
            className="flex items-center gap-2 rounded-xl bg-rutas-verde px-5 py-3 font-bold text-white"
          >
            <Plus size={20} />
            Nueva experiencia
          </Link>

        </div>

        <section className="mb-8 grid grid-cols-3 gap-3">

          {[
            ['Total', experiencias.length],
            ['Publicadas', activas],
            ['Inactivas', inactivas],
          ].map(([titulo, valor]) => (
            <article
              key={titulo}
              className="rounded-2xl bg-white p-4 shadow-sm sm:p-6"
            >
              <p className="text-sm text-gray-500">{titulo}</p>
              <p className="mt-2 text-3xl font-bold text-rutas-verde">
                {cargando || error ? '-' : valor}
              </p>
            </article>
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
              placeholder="Buscar mis experiencias..."
              aria-label="Buscar mis experiencias"
              className="w-full rounded-xl border py-3 pl-12 pr-4 outline-none focus:border-rutas-verde"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">

            {[
              ['todas', 'Todas'],
              ['activas', 'Publicadas'],
              ['inactivas', 'Inactivas'],
            ].map(([valor, etiqueta]) => (
              <button
                key={valor}
                type="button"
                onClick={() => setFiltro(valor)}
                aria-pressed={filtro === valor}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  filtro === valor
                    ? 'bg-rutas-verde text-white'
                    : 'bg-rutas-crema text-rutas-verde'
                }`}
              >
                {etiqueta}
              </button>
            ))}

          </div>
        </section>

        {mensaje && (
          <div role="status" className="mb-5 rounded-xl bg-green-50 p-4 text-green-800">
            {mensaje}
          </div>
        )}

        {error && (
          <div role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {cargando ? (
          <p className="rounded-2xl bg-white p-10 text-center">
            Cargando experiencias...
          </p>
        ) : filtradas.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center">

            <Compass size={48} className="mx-auto text-gray-400" />

            <h2 className="mt-4 text-xl font-bold text-rutas-verde">
              No se encontraron experiencias
            </h2>

            <p className="mt-2 text-gray-500">
              Registra una nueva experiencia o cambia los filtros.
            </p>

          </div>
        ) : (
          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {filtradas.map((experiencia) => (
              <ExperienciaGestionCard
                key={experiencia.id_experiencia}
                experiencia={experiencia}
                onCambiarEstado={cambiarEstado}
                procesando={procesando}
              />
            ))}

          </section>
        )}

      </main>

      <Footer />

    </div>
  )
}
