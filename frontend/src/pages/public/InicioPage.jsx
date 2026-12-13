import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Mountain,
  MapPin,

  Store,
  Users,
  Compass,
} from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import RutaCard from '../../components/turismo/RutaCard'
import ExperienciaCard from '../../components/turismo/ExperienciaCard'

import { obtenerRutas } from '../../services/rutas.service'
import { obtenerExperiencias } from '../../services/experiencias.service'
import { obtenerPrestadores } from '../../services/prestadores.service'

function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export default function InicioPage() {
  const [rutas, setRutas] = useState([])
  const [experiencias, setExperiencias] = useState([])
  const [prestadores, setPrestadores] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todas')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    Promise.all([
      obtenerRutas(),
      obtenerExperiencias(),
      obtenerPrestadores(),
    ])
      .then(([datosRutas, datosExperiencias, datosPrestadores]) => {
        if (!activo) return

        setRutas(datosRutas.rutas || [])
        setExperiencias(datosExperiencias.experiencias || [])
        setPrestadores(datosPrestadores.prestadores || [])
      })
      .catch(() => {
        if (activo) {
          setError('No se pudo cargar la información turística.')
        }
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [])

  const categorias = [
    'Todas',
    ...new Set(rutas.map((ruta) => ruta.categoria)),
  ]

  const rutasFiltradas = rutas.filter((ruta) => {
    const texto = normalizar(
      `${ruta.nombre} ${ruta.descripcion} ${ruta.distrito} ${ruta.categoria}`
    )

    return texto.includes(normalizar(busqueda)) &&
      (categoria === 'Todas' || ruta.categoria === categoria)
  })

  return (
    <div className="min-h-screen bg-rutas-crema">

      <Navbar />

      <main>

        <section
          id="inicio"
          className="relative flex min-h-[560px] scroll-mt-24 items-center justify-center overflow-hidden bg-rutas-verde-oscuro px-6 py-24 text-white"
        >

          <img
            src="/images/branding/hero-ayacucho.jpg"
            alt=""
            onError={(evento) => {
              evento.currentTarget.style.display = 'none'
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-black/55" />

          <div className="relative z-10 mx-auto max-w-4xl text-center">

            <Mountain
              size={65}
              className="mx-auto mb-6 text-rutas-dorado"
            />

            <p className="mb-5 text-sm font-semibold tracking-widest text-rutas-dorado">
              TURISMO COMUNITARIO | AYACUCHO, PERÚ
            </p>

            <h1 className="text-4xl font-extrabold leading-tight md:text-7xl">
              Descubre la magia de Ayacucho
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-200">
              Conecta con nuestra historia, naturaleza,
              tradiciones y comunidades. Vive experiencias
              auténticas y descubre nuevos destinos.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">

              <a
                href="#rutas"
                className="rounded-xl bg-rutas-dorado px-7 py-4 font-bold text-rutas-verde-oscuro hover:brightness-110"
              >
                Explorar rutas
              </a>

              <a
                href="#experiencias"
                className="rounded-xl border border-white px-7 py-4 font-bold hover:bg-white/10"
              >
                Ver experiencias
              </a>

            </div>

          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-10">

          <div className="grid gap-5 sm:grid-cols-3">

            {[
              {
                icono: Compass,
                cantidad: rutas.length,
                nombre: 'Rutas turísticas',
              },
              {
                icono: Store,
                cantidad: prestadores.length,
                nombre: 'Prestadores locales',
              },
              {
                icono: Users,
                cantidad: experiencias.length,
                nombre: 'Experiencias',
              },
            ].map(({ icono: Icono, cantidad, nombre }) => (
              <article
                key={nombre}
                className="rounded-2xl bg-white p-6 text-center shadow-sm"
              >
                <Icono
                  size={32}
                  className="mx-auto text-rutas-terracota"
                />

                <p className="mt-3 text-3xl font-bold text-rutas-verde">
                  {cargando || error ? '-' : cantidad}
                </p>

                <p className="mt-1 text-gray-600">
                  {nombre}
                </p>

              </article>
            ))}

          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="mx-auto max-w-6xl rounded-xl bg-red-100 p-5 text-red-800"
          >
            {error}

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ml-3 font-bold underline"
            >
              Reintentar
            </button>

          </div>
        )}

        <section
          id="rutas"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16"
        >

          <div className="mb-10 text-center">

            <p className="font-semibold uppercase tracking-widest text-rutas-terracota">
              Explora Ayacucho
            </p>

            <h2 className="mt-3 text-4xl font-bold text-rutas-verde">
              Destinos turísticos
            </h2>

            <p className="mt-3 text-gray-600">
              Descubre nuestra riqueza cultural, histórica y natural.
            </p>

          </div>

          <div className="mx-auto mb-7 flex max-w-2xl items-center gap-3 rounded-xl bg-white px-5 py-4 shadow-sm">

            <Search
              size={23}
              className="text-rutas-verde"
            />

            <input
              type="search"
              aria-label="Buscar destinos"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="¿Qué lugar deseas conocer?"
              className="w-full bg-transparent outline-none"
            />

          </div>

          <div className="mb-10 flex flex-wrap justify-center gap-3">

            {categorias.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={categoria === item}
                onClick={() => setCategoria(item)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  categoria === item
                    ? 'bg-rutas-verde text-white'
                    : 'bg-white text-rutas-verde hover:bg-rutas-dorado/30'
                }`}
              >
                {item}
              </button>
            ))}

          </div>

          {cargando ? (
            <p className="py-12 text-center text-gray-600">
              Cargando destinos...
            </p>
          ) : !error && rutasFiltradas.length === 0 ? (
            <p className="py-12 text-center text-gray-600">
              No se encontraron rutas.
            </p>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">

              {rutasFiltradas.map((ruta) => (
                <RutaCard
                  key={ruta.id_ruta}
                  ruta={ruta}
                />
              ))}

            </div>
          )}

        </section>

        <section
          id="experiencias"
          className="scroll-mt-24 bg-white px-5 py-16"
        >

          <div className="mx-auto max-w-7xl">

            <h2 className="text-center text-4xl font-bold text-rutas-verde">
              Experiencias turísticas
            </h2>

            <p className="mb-10 mt-4 text-center text-gray-600">
              Vive nuestras tradiciones junto a los emprendedores locales.
            </p>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {experiencias.slice(0, 6).map((experiencia) => (
                <ExperienciaCard
                  key={experiencia.id_experiencia}
                  experiencia={experiencia}
                />
              ))}

            </div>

            <div className="mt-10 text-center">

              <Link
                to="/experiencias"
                className="inline-block rounded-xl bg-rutas-verde px-8 py-4 font-bold text-white hover:opacity-90"
              >
                Ver todas las experiencias
              </Link>

            </div>

          </div>

        </section>

        <section
          id="prestadores"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16"
        >

          <h2 className="text-center text-4xl font-bold text-rutas-verde">
            Prestadores locales
          </h2>

          <p className="mb-10 mt-4 text-center text-gray-600">
            Conoce los emprendimientos de turismo comunitario.
          </p>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {prestadores.map((prestador) => (
              <article
                key={prestador.id_prestador}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >

                <Store
                  size={32}
                  className="text-rutas-terracota"
                />

                <h3 className="mt-4 text-xl font-bold text-rutas-verde">
                  {prestador.nombre_comercial}
                </h3>

                <p className="mt-2 text-sm font-medium text-rutas-terracota">
                  {prestador.categoria}
                </p>

                <p className="mt-3 text-sm text-gray-600">
                  {prestador.descripcion}
                </p>

                <p className="mt-4 flex items-center gap-2 text-sm">
                  <MapPin size={17} />
                  {prestador.direccion}
                </p>

              </article>
            ))}

          </div>
        </section>

        <section
          id="nosotros"
          className="scroll-mt-24 bg-rutas-verde px-6 py-20 text-center text-white"
        >

          <h2 className="text-3xl font-bold md:text-5xl">
            Vive el turismo comunitario
          </h2>

          <p className="mx-auto mt-6 max-w-3xl leading-relaxed text-gray-200">
            Rutas Vivas Comunitarias busca conectar a los visitantes
            con la identidad cultural de Ayacucho, promover los
            emprendimientos locales y contribuir al desarrollo
            del turismo responsable.
          </p>

          <a
            href="#rutas"
            className="mt-8 inline-block rounded-xl bg-rutas-dorado px-7 py-4 font-bold text-rutas-verde"
          >
            Comienza a explorar
          </a>

        </section>

      </main>

      <Footer />

    </div>
  )
}

