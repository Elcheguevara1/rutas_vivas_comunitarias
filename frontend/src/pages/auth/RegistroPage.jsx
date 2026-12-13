import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Mountain,
  UserPlus,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

const datosIniciales = {
  nombres: '',
  apellidos: '',
  correo: '',
  telefono: '',
  password: '',
  confirmarPassword: '',
}

const campos = [
  {
    nombre: 'nombres',
    etiqueta: 'Nombres',
    tipo: 'text',
    minimo: 2,
    maximo: 100,
    autocomplete: 'given-name',
    requerido: true,
  },
  {
    nombre: 'apellidos',
    etiqueta: 'Apellidos',
    tipo: 'text',
    minimo: 2,
    maximo: 100,
    autocomplete: 'family-name',
    requerido: true,
  },
  {
    nombre: 'correo',
    etiqueta: 'Correo electronico',
    tipo: 'email',
    maximo: 150,
    autocomplete: 'email',
    requerido: true,
  },
  {
    nombre: 'telefono',
    etiqueta: 'Telefono (opcional)',
    tipo: 'tel',
    maximo: 16,
    autocomplete: 'tel',
    requerido: false,
  },
]

export default function RegistroPage() {
  const { registro } = useAuth()
  const navigate = useNavigate()

  const [formulario, setFormulario] = useState(datosIniciales)
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState(false)

  function actualizarCampo(evento) {
    const { name, value } = evento.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()

    if (cargando || exito) return

    setError('')

    if (formulario.password !== formulario.confirmarPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    if (formulario.password.length < 12) {
      setError(
        'La contraseña debe tener al menos 12 caracteres.'
      )
      return
    }

    if (
      new TextEncoder().encode(formulario.password).length > 72
    ) {
      setError(
        'La contraseña supera el limite de 72 bytes.'
      )
      return
    }

    if (
      formulario.telefono.trim() &&
      !/^\+?[0-9]{7,15}$/.test(formulario.telefono.trim())
    ) {
      setError('Ingresa un numero de telefono valido.')
      return
    }

    const datos = {
      nombres: formulario.nombres.trim(),
      apellidos: formulario.apellidos.trim(),
      correo: formulario.correo.trim().toLowerCase(),
      password: formulario.password,
    }

    if (formulario.telefono.trim()) {
      datos.telefono = formulario.telefono.trim()
    }

    setCargando(true)

    try {
      await registro(datos)
      setExito(true)
      setFormulario(datosIniciales)
    } catch (error) {
      setError(obtenerMensajeError(error))
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="min-h-screen bg-rutas-crema px-5 py-10">

      <div className="mx-auto max-w-3xl">

        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={20} />
          Volver al inicio
        </Link>

        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">

          <header className="bg-rutas-verde p-8 text-center text-white">

            <Mountain
              size={55}
              className="mx-auto mb-4 text-rutas-dorado"
            />

            <h1 className="text-3xl font-bold">
              Rutas Vivas Comunitarias
            </h1>

            <p className="mt-3 text-gray-200">
              Descubre, conecta y vive nuestra cultura.
            </p>

          </header>

          <div className="p-6 md:p-10">

            <h2 className="text-3xl font-bold text-rutas-verde">
              Crear una cuenta
            </h2>

            <p className="mt-2 text-gray-600">
              Registrate para explorar y reservar experiencias.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl bg-red-100 p-4 text-red-800"
              >
                {error}
              </div>
            )}

            {exito ? (

              <div
                role="status"
                className="mt-8 rounded-2xl bg-green-50 p-8 text-center"
              >

                <h3 className="text-2xl font-bold text-green-800">
                  Cuenta creada correctamente
                </h3>

                <p className="mt-3 text-green-700">
                  Ya puedes iniciar sesion con tus credenciales.
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="mt-6 rounded-xl bg-rutas-verde px-6 py-3 font-bold text-white"
                >
                  Iniciar sesion
                </button>

              </div>

            ) : (

              <form
                onSubmit={manejarEnvio}
                className="mt-8"
              >

                <div className="grid gap-5 md:grid-cols-2">

                  {campos.map((campo) => (

                    <div key={campo.nombre}>

                      <label
                        htmlFor={campo.nombre}
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        {campo.etiqueta}
                      </label>

                      <input
                        id={campo.nombre}
                        name={campo.nombre}
                        type={campo.tipo}
                        value={formulario[campo.nombre]}
                        onChange={actualizarCampo}
                        minLength={campo.minimo}
                        maxLength={campo.maximo}
                        autoComplete={campo.autocomplete}
                        required={campo.requerido}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rutas-verde"
                      />

                    </div>

                  ))}

                  {[
                    ['password', 'Contraseña'],
                    ['confirmarPassword', 'Confirmar contraseña'],
                  ].map(([nombre, etiqueta]) => (

                    <div key={nombre}>

                      <label
                        htmlFor={nombre}
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        {etiqueta}
                      </label>

                      <div className="flex items-center rounded-xl border border-gray-300 px-4">

                        <input
                          id={nombre}
                          name={nombre}
                          type={mostrarPassword ? 'text' : 'password'}
                          value={formulario[nombre]}
                          onChange={actualizarCampo}
                          minLength={12}
                          maxLength={72}
                          autoComplete="new-password"
                          required
                          className="min-w-0 flex-1 py-3 outline-none"
                        />

                        <button
                          type="button"
                          aria-label={
                            mostrarPassword
                              ? 'Ocultar contraseñas'
                              : 'Mostrar contraseñas'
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

                  ))}

                </div>

                <div className="mt-5 rounded-xl bg-rutas-crema p-4 text-sm text-gray-600">

                  Utiliza una contraseña de al menos
                  12 caracteres. Tu cuenta se registrara
                  inicialmente con el rol visitante.

                </div>

                <button
                  type="submit"
                  disabled={cargando}
                  className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-rutas-verde py-4 font-bold text-white disabled:opacity-50"
                >
                  <UserPlus size={21} />

                  {cargando
                    ? 'Creando cuenta...'
                    : 'Crear mi cuenta'}
                </button>

              </form>

            )}

            <p className="mt-7 text-center text-sm text-gray-600">

              ¿Ya tienes una cuenta?{' '}

              <Link
                to="/login"
                className="font-bold text-rutas-verde"
              >
                Inicia sesion
              </Link>

            </p>

          </div>

        </div>

      </div>

    </main>
  )
}
