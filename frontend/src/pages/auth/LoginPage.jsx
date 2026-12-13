import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Mountain,
  ArrowLeft,
  LogIn,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  async function manejarEnvio(evento) {
    evento.preventDefault()

    if (cargando) return

    setError('')
    setCargando(true)

    try {
      await login({
        correo: correo.trim().toLowerCase(),
        password,
      })

      navigate('/mi-panel', { replace: true })
    } catch (error) {
      setError(obtenerMensajeError(error))
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="min-h-screen bg-rutas-crema">

      <div className="grid min-h-screen lg:grid-cols-2">

        <section className="relative hidden overflow-hidden bg-rutas-verde lg:flex lg:flex-col lg:justify-end lg:p-14">

          <img
            src="/images/branding/hero-ayacucho.jpg"
            alt="Ayacucho"
            onError={(evento) => {
              evento.currentTarget.style.display = 'none'
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-black/60" />

          <div className="relative text-white">

            <Mountain
              size={65}
              className="mb-6 text-rutas-dorado"
            />

            <h1 className="text-5xl font-bold leading-tight">
              Descubre, conecta y vive nuestra cultura.
            </h1>

            <p className="mt-6 text-lg text-gray-200">
              Explora Ayacucho, conoce nuestras
              comunidades y vive experiencias inolvidables.
            </p>

          </div>

        </section>

        <section className="flex items-center justify-center px-6 py-12">

          <div className="w-full max-w-md">

            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-2 font-semibold text-rutas-verde"
            >
              <ArrowLeft size={20} />
              Volver al inicio
            </Link>

            <div className="rounded-3xl bg-white p-8 shadow-lg">

              <Mountain
                size={45}
                className="mb-5 text-rutas-verde"
              />

              <h2 className="text-3xl font-bold text-rutas-verde">
                Bienvenido
              </h2>

              <p className="mt-2 text-gray-500">
                Inicia sesion en Rutas Vivas Comunitarias.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl bg-red-100 p-4 text-sm text-red-800"
                >
                  {error}
                </div>
              )}

              <form
                onSubmit={manejarEnvio}
                className="mt-8 space-y-5"
              >

                <div>

                  <label
                    htmlFor="correo"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Correo electronico
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-gray-300 px-4">

                    <Mail
                      size={20}
                      className="shrink-0 text-gray-400"
                    />

                    <input
                      id="correo"
                      type="email"
                      value={correo}
                      onChange={(evento) =>
                        setCorreo(evento.target.value)
                      }
                      autoComplete="email"
                      placeholder="correo@ejemplo.com"
                      maxLength={150}
                      required
                      className="w-full bg-transparent py-3 outline-none"
                    />

                  </div>

                </div>

                <div>

                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Contraseña
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-gray-300 px-4">

                    <Lock
                      size={20}
                      className="shrink-0 text-gray-400"
                    />

                    <input
                      id="password"
                      type={mostrarPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(evento) =>
                        setPassword(evento.target.value)
                      }
                      autoComplete="current-password"
                      placeholder="Ingresa tu contraseña"
                      maxLength={72}
                      required
                      className="min-w-0 flex-1 bg-transparent py-3 outline-none"
                    />

                    <button
                      type="button"
                      aria-label={
                        mostrarPassword
                          ? 'Ocultar contraseña'
                          : 'Mostrar contraseña'
                      }
                      onClick={() =>
                        setMostrarPassword(!mostrarPassword)
                      }
                      className="text-gray-500"
                    >
                      {mostrarPassword
                        ? <EyeOff size={20} />
                        : <Eye size={20} />}
                    </button>

                  </div>

                </div>

                <button
                  type="submit"
                  disabled={cargando}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rutas-verde py-4 font-bold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  <LogIn size={20} />

                  {cargando
                    ? 'Iniciando sesion...'
                    : 'Iniciar sesion'}
                </button>

              </form>

              <p className="mt-7 text-center text-sm text-gray-600">

                ¿No tienes una cuenta?{' '}

                <Link
                  to="/registro"
                  className="font-bold text-rutas-verde"
                >
                  Registrate
                </Link>

              </p>

            </div>

            <p className="mt-6 text-center text-xs text-gray-500">
              Rutas Vivas Comunitarias | Ayacucho, Peru
            </p>

          </div>

        </section>

      </div>

    </main>
  )
}
