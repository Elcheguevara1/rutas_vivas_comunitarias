import {
  useEffect,
  useState,
  useCallback,
} from 'react'

import { Link, useParams } from 'react-router-dom'

import {
  ArrowLeft,
  Clock,
  Store,
  MapPin,
} from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import FormularioReserva from '../../components/turismo/FormularioReserva'

import {
  obtenerExperienciaPorId,
  obtenerDisponibilidad,
} from '../../services/experiencias.service'

import {
  formatearDuracion,
  obtenerImagenExperiencia,
} from '../../utils/formatos'

function ContenidoExperiencia({ id }) {
  const [experiencia, setExperiencia] = useState(null)
  const [disponibilidad, setDisponibilidad] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const actualizarDisponibilidad = useCallback(async () => {
    const datos = await obtenerDisponibilidad(id)

    setDisponibilidad(datos.disponibilidad || [])
  }, [id])

  useEffect(() => {
    let activo = true

    window.scrollTo(0, 0)

    Promise.all([
      obtenerExperienciaPorId(id),
      obtenerDisponibilidad(id),
    ])
      .then(([datosExperiencia, datosDisponibilidad]) => {
        if (!activo) return

        setExperiencia(datosExperiencia)
        setDisponibilidad(
          datosDisponibilidad.disponibilidad || []
        )
      })
      .catch(() => {
        if (activo) {
          setError('No se pudo cargar la experiencia solicitada.')
        }
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [id])

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-10">

      <Link
        to="/experiencias"
        className="mb-7 inline-flex items-center gap-2 font-semibold text-rutas-verde"
      >
        <ArrowLeft size={20} />
        Volver a experiencias
      </Link>

      {cargando ? (

        <p>Cargando experiencia...</p>

      ) : error ? (

        <p role="alert" className="rounded-xl bg-red-100 p-5 text-red-800">
          {error}
        </p>

      ) : experiencia && (

        <>

          <div className="relative overflow-hidden rounded-3xl">

            <img
              src={obtenerImagenExperiencia(experiencia)}
              alt={experiencia.titulo}
              onError={(evento) => {
                evento.currentTarget.onerror = null
                evento.currentTarget.src =
                  '/images/branding/placeholder.svg'
              }}
              className="h-72 w-full object-cover md:h-[420px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />

            <div className="absolute bottom-0 p-6 text-white md:p-10">

              <span className="rounded-full bg-rutas-dorado px-4 py-2 text-sm font-bold text-rutas-verde">
                {experiencia.categoria}
              </span>

              <h1 className="mt-5 max-w-4xl text-3xl font-bold md:text-5xl">
                {experiencia.titulo}
              </h1>

            </div>

          </div>

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-5">

            <div className="space-y-6 lg:col-span-3">

              <section className="rounded-2xl bg-white p-7 shadow-sm">

                <h2 className="text-2xl font-bold text-rutas-verde">
                  Sobre esta experiencia
                </h2>

                <p className="mt-5 leading-relaxed text-gray-600">
                  {experiencia.descripcion}
                </p>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">

                  <div className="flex items-center gap-3 rounded-xl bg-rutas-crema p-4">

                    <Clock size={25} className="text-rutas-verde" />

                    <div>
                      <p className="text-xs text-gray-500">
                        Duracion
                      </p>

                      <p className="font-bold">
                        {formatearDuracion(experiencia.duracion_minutos)}
                      </p>
                    </div>

                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-rutas-crema p-4">

                    <MapPin size={25} className="text-rutas-verde" />

                    <div>
                      <p className="text-xs text-gray-500">
                        Region
                      </p>

                      <p className="font-bold">
                        Ayacucho, Peru
                      </p>
                    </div>

                  </div>

                </div>

              </section>

              <section className="rounded-2xl bg-white p-7 shadow-sm">

                <Store
                  size={35}
                  className="mb-4 text-rutas-terracota"
                />

                <h2 className="text-2xl font-bold text-rutas-verde">
                  Prestador turistico
                </h2>

                <p className="mt-4 text-xl font-semibold">
                  {experiencia.nombre_comercial}
                </p>

                <p className="mt-2 text-sm text-green-700">
                  Prestador aprobado en la plataforma
                </p>

              </section>

              <section className="rounded-2xl bg-white p-7 shadow-sm">

                <h2 className="text-2xl font-bold text-rutas-verde">
                  Informacion de la reserva
                </h2>

                <p className="mt-4 leading-relaxed text-gray-600">
                  Selecciona un horario disponible y la cantidad
                  de participantes. El prestador evaluara tu
                  solicitud y podras consultar su estado desde
                  tu panel de usuario.
                </p>

              </section>

            </div>

            <div className="lg:col-span-2">

              <FormularioReserva
                experiencia={experiencia}
                disponibilidad={disponibilidad}
                actualizarDisponibilidad={actualizarDisponibilidad}
              />

            </div>

          </div>

        </>

      )}

    </main>
  )
}

export default function ExperienciaDetallePage() {
  const { id } = useParams()

  return (
    <div className="min-h-screen bg-rutas-crema">

      <Navbar />

      <ContenidoExperiencia key={id} id={id} />

      <Footer />

    </div>
  )
}
