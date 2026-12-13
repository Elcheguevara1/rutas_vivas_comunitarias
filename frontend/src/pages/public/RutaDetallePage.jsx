import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Clock, Route } from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import MapaRuta from '../../components/maps/MapaRuta'

import {
  obtenerRutaPorId,
  obtenerPuntosInteres,
} from '../../services/rutas.service'

import { obtenerImagenRuta } from '../../config/imagenes'

export default function RutaDetallePage() {
  const { id } = useParams()

  return <RutaDetalle key={id} id={id} />
}

function RutaDetalle({ id }) {
  const [ruta, setRuta] = useState(null)
  const [puntos, setPuntos] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    window.scrollTo(0, 0)

    Promise.all([
      obtenerRutaPorId(id),
      obtenerPuntosInteres(id),
    ])
      .then(([datosRuta, datosPuntos]) => {
        if (!activo) return

        setRuta(datosRuta)
        setPuntos(datosPuntos.puntos_interes || [])
      })
      .catch(() => {
        if (activo) {
          setError(
            'No se pudo cargar la información de la ruta solicitada.'
          )
        }
      })

    return () => {
      activo = false
    }
  }, [id])

  return (
    <div className="min-h-screen bg-rutas-crema">

      {/* Barra de navegación */}

      <Navbar />

      <main className="mx-auto min-h-[60vh] max-w-6xl px-5 py-12">

        {/* Botón para regresar */}

        <Link
          to="/"
          className="mb-7 inline-flex items-center gap-2 font-semibold text-rutas-verde hover:text-rutas-terracota"
        >
          <ArrowLeft size={20} />
          Volver al inicio
        </Link>

        {/* Control de errores y carga */}

        {error ? (

          <div
            role="alert"
            className="rounded-xl bg-red-100 p-6 text-red-800"
          >
            <h2 className="text-xl font-bold">
              Error al cargar la ruta
            </h2>

            <p className="mt-2">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-red-700 px-5 py-2 font-semibold text-white"
            >
              Reintentar
            </button>
          </div>

        ) : !ruta ? (

          <div
            role="status"
            className="rounded-2xl bg-white p-12 text-center shadow-sm"
          >
            <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-rutas-verde" />

            <p className="font-medium text-rutas-verde">
              Cargando información de la ruta...
            </p>
          </div>

        ) : (

          <>

            {/* Fotografía principal del destino */}

            <img
              src={obtenerImagenRuta(ruta)}
              alt={ruta.nombre}
              onError={(evento) => {
                const imagen = evento.currentTarget

                if (
                  !imagen.src.endsWith(
                    '/images/branding/placeholder.svg'
                  )
                ) {
                  imagen.src =
                    '/images/branding/placeholder.svg'
                }
              }}
              className="h-72 w-full rounded-2xl object-cover shadow-md md:h-96"
            />

            {/* Información general de la ruta */}

            <section className="mt-8 rounded-2xl bg-white p-7 shadow-sm">

              <span className="inline-block rounded-full bg-rutas-crema px-4 py-2 text-sm font-bold text-rutas-terracota">
                {ruta.categoria}
              </span>

              <h1 className="mt-4 text-3xl font-bold text-rutas-verde md:text-5xl">
                {ruta.nombre}
              </h1>

              <p className="mt-5 leading-relaxed text-gray-600">
                {ruta.descripcion}
              </p>

              {/* Características del recorrido */}

              <div className="mt-7 grid gap-4 sm:grid-cols-3">

                {/* Ubicación */}

                <div className="rounded-xl bg-rutas-crema p-5">

                  <MapPin
                    size={26}
                    className="mb-3 text-rutas-terracota"
                  />

                  <p className="text-sm text-gray-500">
                    Ubicación
                  </p>

                  <p className="mt-1 font-semibold text-rutas-verde">
                    {ruta.distrito}, {ruta.provincia}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {ruta.departamento}, Perú
                  </p>

                </div>

                {/* Distancia */}

                <div className="rounded-xl bg-rutas-crema p-5">

                  <Route
                    size={26}
                    className="mb-3 text-rutas-terracota"
                  />

                  <p className="text-sm text-gray-500">
                    Distancia
                  </p>

                  <p className="mt-1 text-xl font-bold text-rutas-verde">
                    {Number(ruta.distancia_km)} km
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    Distancia referencial
                  </p>

                </div>

                {/* Duración */}

                <div className="rounded-xl bg-rutas-crema p-5">

                  <Clock
                    size={26}
                    className="mb-3 text-rutas-terracota"
                  />

                  <p className="text-sm text-gray-500">
                    Duración estimada
                  </p>

                  <p className="mt-1 text-xl font-bold text-rutas-verde">
                    {ruta.duracion_minutos} minutos
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {Math.floor(ruta.duracion_minutos / 60)} h{' '}
                    {ruta.duracion_minutos % 60} min
                  </p>

                </div>

              </div>

              {/* Nivel de dificultad */}

              <div className="mt-6 flex flex-wrap items-center gap-3">

                <span className="font-medium text-gray-600">
                  Nivel de dificultad:
                </span>

                <span
                  className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
                    ruta.dificultad === 'facil'
                      ? 'bg-green-100 text-green-800'
                      : ruta.dificultad === 'moderada'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {ruta.dificultad === 'facil'
                    ? 'Fácil'
                    : ruta.dificultad === 'dificil'
                      ? 'Difícil'
                      : ruta.dificultad}
                </span>

              </div>

            </section>

            {/* MAPA INTERACTIVO LEAFLET */}

            <div className="mt-10">

              <MapaRuta
                key={ruta.id_ruta}
                ruta={ruta}
                puntos={puntos}
              />

            </div>

            {/* Puntos de interés turístico */}

            <section className="mt-10">

              <div className="mb-6">

                <h2 className="text-3xl font-bold text-rutas-verde">
                  Puntos de interés
                </h2>

                <p className="mt-2 text-gray-600">
                  Descubre los lugares que forman parte
                  de este recorrido turístico.
                </p>

                <p className="mt-2 text-sm font-semibold text-rutas-terracota">
                  {puntos.length} puntos registrados
                </p>

              </div>

              {puntos.length === 0 ? (

                <div className="rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">
                  Esta ruta todavía no tiene puntos de interés registrados.
                </div>

              ) : (

                <div className="grid gap-5 md:grid-cols-3">

                  {puntos.map((punto) => (

                    <article
                      key={punto.id_punto}
                      className="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >

                      {/* Número del punto */}

                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-rutas-verde text-lg font-bold text-white">
                        {punto.orden}
                      </span>

                      {/* Nombre */}

                      <h3 className="mt-4 text-xl font-bold text-rutas-verde">
                        {punto.nombre}
                      </h3>

                      {/* Categoría */}

                      <p className="mt-2 text-sm font-medium text-rutas-terracota">
                        {punto.categoria}
                      </p>

                      {/* Descripción */}

                      <p className="mt-3 leading-relaxed text-gray-600">
                        {punto.descripcion}
                      </p>

                      {/* Coordenadas geográficas */}

                      {punto.latitud != null &&
                        punto.longitud != null &&
                        Number.isFinite(Number(punto.latitud)) &&
                        Number.isFinite(Number(punto.longitud)) && (

                          <div className="mt-5 rounded-lg bg-rutas-crema p-3">

                            <p className="flex items-center gap-2 text-sm font-semibold text-rutas-verde">

                              <MapPin size={17} />

                              Coordenadas

                            </p>

                            <p className="mt-2 text-xs text-gray-600">
                              Latitud: {Number(punto.latitud).toFixed(6)}
                            </p>

                            <p className="mt-1 text-xs text-gray-600">
                              Longitud: {Number(punto.longitud).toFixed(6)}
                            </p>

                          </div>

                        )}

                    </article>

                  ))}

                </div>

              )}

            </section>

            {/* Información complementaria */}

            <section className="mt-10 rounded-2xl bg-rutas-verde p-8 text-white">

              <h2 className="text-2xl font-bold">
                Vive una experiencia responsable
              </h2>

              <p className="mt-4 leading-relaxed text-gray-200">
                Respeta nuestro patrimonio cultural,
                protege el medio ambiente y apoya
                a los emprendimientos locales durante
                tu visita a Ayacucho.
              </p>

              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rutas-dorado px-6 py-3 font-bold text-rutas-verde"
              >
                <ArrowLeft size={18} />
                Explorar más destinos
              </Link>

            </section>

          </>

        )}

      </main>

      {/* Pie de página */}

      <Footer />

    </div>
  )
}