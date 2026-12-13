
import { useEffect, useState } from 'react'

import {
  Mountain,
  Monitor,
  Server,
  Database,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

import {
  obtenerEstadoSistema,
} from '../../services/health.service'

function DiagnosticoPage() {
  const [estado, setEstado] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  async function verificarSistema() {
    setCargando(true)
    setError('')
    setEstado(null)

    try {
      const datos = await obtenerEstadoSistema()

      setEstado(datos)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'No se pudo establecer conexión con el backend.'
      )
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let activo = true

    obtenerEstadoSistema()
      .then((datos) => {
        if (activo) {
          setEstado(datos)
        }
      })
      .catch(() => {
        if (activo) {
          setError('No se pudo conectar con la API.')
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false)
        }
      })

    return () => {
      activo = false
    }
  }, [])

  const conectado =
    estado?.status === 'ok' &&
    estado?.conexion === 'activa'

  return (
    <main className="min-h-screen bg-rutas-crema">

      <header className="bg-rutas-verde px-6 py-5 text-white shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center gap-4">

          <Mountain
            size={44}
            className="text-rutas-dorado"
          />

          <div>
            <h1 className="text-xl font-bold md:text-2xl">
              Rutas Vivas Comunitarias
            </h1>

            <p className="text-sm text-rutas-dorado">
              Descubre, conecta y vive nuestra cultura.
            </p>
          </div>

        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-12">

        <div className="mb-10 text-center">

          <span className="rounded-full bg-rutas-dorado/30 px-4 py-2 text-sm font-semibold text-rutas-verde">
            Entorno de desarrollo
          </span>

          <h2 className="mt-6 text-3xl font-bold text-rutas-verde md:text-5xl">
            Plataforma turística de Ayacucho
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Verificación de la arquitectura tecnológica
            y conectividad de los componentes del sistema.
          </p>

        </div>

        <div className="grid gap-6 md:grid-cols-3">

          <article className="rounded-2xl bg-white p-7 shadow-md">

            <Monitor
              size={38}
              className="mb-4 text-rutas-verde"
            />

            <h3 className="text-xl font-bold">
              Frontend
            </h3>

            <p className="mt-2 text-gray-500">
              React + Vite + Tailwind CSS
            </p>

            <div className="mt-5 flex items-center gap-2 text-green-700">
              <CheckCircle2 size={20} />
              Servidor activo
            </div>

          </article>

          <article className="rounded-2xl bg-white p-7 shadow-md">

            <Server
              size={38}
              className="mb-4 text-rutas-terracota"
            />

            <h3 className="text-xl font-bold">
              Backend
            </h3>

            <p className="mt-2 text-gray-500">
              NestJS + API REST
            </p>

            <div className="mt-5">
              {cargando ? (
                <p className="text-gray-500">
                  Verificando...
                </p>
              ) : estado?.status === 'ok' ? (
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 size={20} />
                  API operativa
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600">
                  <AlertCircle size={20} />
                  No disponible
                </div>
              )}
            </div>

          </article>

          <article className="rounded-2xl bg-white p-7 shadow-md">

            <Database
              size={38}
              className="mb-4 text-rutas-verde"
            />

            <h3 className="text-xl font-bold">
              Base de datos
            </h3>

            <p className="mt-2 text-gray-500">
              PostgreSQL + PostGIS
            </p>

            <div className="mt-5">
              {cargando ? (
                <p className="text-gray-500">
                  Verificando...
                </p>
              ) : conectado ? (
                <div className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 size={20} />
                  Conexión activa
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600">
                  <AlertCircle size={20} />
                  Conexión no confirmada
                </div>
              )}
            </div>

          </article>

        </div>

        <section className="mt-8 rounded-2xl bg-white p-7 shadow-md">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <h3 className="text-xl font-bold text-rutas-verde">
              Estado general del sistema
            </h3>

            <button
              type="button"
              onClick={verificarSistema}
              disabled={cargando}
              className="flex items-center gap-2 rounded-xl bg-rutas-verde px-5 py-3 font-semibold text-white transition hover:bg-rutas-verde-oscuro disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={cargando ? 'animate-spin' : ''}
              />

              Verificar conexión
            </button>

          </div>

          {cargando && (
            <p className="mt-5 text-gray-500">
              Consultando el servidor...
            </p>
          )}

          {error && (
            <div className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          {estado && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">

              {[
                ['Sistema', estado.sistema],
                ['Estado', estado.status],
                ['Servidor', estado.servidor],
                ['Base de datos', estado.base_datos],
                ['Conexión', estado.conexion],
                ['Tiempo activo', `${estado.uptime_segundos} segundos`],
              ].map(([nombre, valor]) => (
                <div
                  key={nombre}
                  className="rounded-xl bg-rutas-crema p-4"
                >
                  <p className="text-sm text-gray-500">
                    {nombre}
                  </p>

                  <p className="mt-1 font-semibold text-rutas-verde">
                    {valor}
                  </p>
                </div>
              ))}

            </div>
          )}

        </section>

      </section>

      <footer className="bg-rutas-verde px-6 py-6 text-center text-white">

        <p className="font-semibold">
          Rutas Vivas Comunitarias
        </p>

        <p className="mt-2 text-sm text-rutas-dorado">
          Ayacucho, Perú — 2026
        </p>

      </footer>

    </main>
  )
}

export default DiagnosticoPage

