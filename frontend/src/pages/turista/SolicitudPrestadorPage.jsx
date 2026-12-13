import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Store,
  MapPin,
  LocateFixed,
  ArrowLeft,
  Send,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'

import useAuth from '../../hooks/useAuth'

import {
  solicitarRegistroPrestador,
} from '../../services/prestadores.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

const categorias = [
  'Turismo comunitario',
  'Artesania',
  'Gastronomia',
  'Turismo cultural',
  'Turismo de aventura',
  'Turismo de naturaleza',
  'Guiado turistico',
  'Hospedaje',
  'Transporte turistico',
  'Otros',
]

const datosIniciales = {
  nombre_comercial: '',
  categoria: '',
  descripcion: '',
  direccion: '',
  telefono_contacto: '',
  latitud: '',
  longitud: '',
  imagen_url: '',
}

const claseCampo =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-rutas-verde focus:ring-2 focus:ring-rutas-verde/20'

export default function SolicitudPrestadorPage() {
  const { usuario, token } = useAuth()

  const [datos, setDatos] = useState(datosIniciales)
  const [enviando, setEnviando] = useState(false)
  const [ubicando, setUbicando] = useState(false)
  const [error, setError] = useState('')
  const [errorUbicacion, setErrorUbicacion] = useState('')
  const [solicitudEnviada, setSolicitudEnviada] =
    useState(false)

  function actualizarCampo(evento) {
    const { name, value } = evento.target

    setDatos((anteriores) => ({
      ...anteriores,
      [name]: value,
    }))

    setError('')
  }

  function obtenerUbicacion() {
    setErrorUbicacion('')

    if (!navigator.geolocation) {
      setErrorUbicacion(
        'Tu navegador no admite geolocalizacion.'
      )
      return
    }

    setUbicando(true)

    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        setDatos((anteriores) => ({
          ...anteriores,
          latitud: posicion.coords.latitude.toFixed(6),
          longitud: posicion.coords.longitude.toFixed(6),
        }))

        setUbicando(false)
      },
      () => {
        setErrorUbicacion(
          'No se pudo obtener tu ubicacion. Puedes ingresar las coordenadas manualmente o dejarlas vacias.'
        )

        setUbicando(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    )
  }

  async function enviarSolicitud(evento) {
    evento.preventDefault()

    if (enviando || solicitudEnviada) return

    setError('')

    const nombre = datos.nombre_comercial.trim()
    const categoria = datos.categoria.trim()
    const telefono = datos.telefono_contacto.trim()

    if (!token || usuario?.rol !== 'visitante') {
      setError(
        'Solo los visitantes pueden registrar una solicitud.'
      )
      return
    }

    if (nombre.length < 3 || nombre.length > 150) {
      setError(
        'El nombre comercial debe tener entre 3 y 150 caracteres.'
      )
      return
    }

    if (categoria.length < 3 || categoria.length > 80) {
      setError('Selecciona una categoria valida.')
      return
    }

    if (telefono && !/^\+?[0-9]{7,15}$/.test(telefono)) {
      setError(
        'Ingresa un telefono valido, sin espacios ni guiones.'
      )
      return
    }

    const solicitud = {
      nombre_comercial: nombre,
      categoria,
    }

    const camposOpcionales = [
      'descripcion',
      'direccion',
      'telefono_contacto',
      'imagen_url',
    ]

    for (const campo of camposOpcionales) {
      const valor = datos[campo].trim()

      if (valor) {
        solicitud[campo] = valor
      }
    }

    const tieneLatitud = datos.latitud.trim() !== ''
    const tieneLongitud = datos.longitud.trim() !== ''

    if (tieneLatitud !== tieneLongitud) {
      setError(
        'Debes ingresar la latitud y la longitud juntas.'
      )
      return
    }

    if (tieneLatitud && tieneLongitud) {
      const latitud = Number(datos.latitud)
      const longitud = Number(datos.longitud)

      if (
        !Number.isFinite(latitud) ||
        !Number.isFinite(longitud) ||
        latitud < -90 ||
        latitud > 90 ||
        longitud < -180 ||
        longitud > 180
      ) {
        setError('Las coordenadas ingresadas no son validas.')
        return
      }

      solicitud.latitud = latitud
      solicitud.longitud = longitud
    }

    if (solicitud.imagen_url) {
      try {
        const url = new URL(solicitud.imagen_url)

        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('Protocolo no permitido')
        }
      } catch {
        setError(
          'La imagen debe tener una URL HTTP o HTTPS valida.'
        )
        return
      }
    }

    setEnviando(true)

    try {
      await solicitarRegistroPrestador(
        solicitud,
        token
      )

      setSolicitudEnviada(true)
    } catch (err) {
      if (err.response?.status === 409) {
        setError(
          'Ya existe una solicitud o un emprendimiento asociado a tu cuenta.'
        )
      } else {
        setError(obtenerMensajeError(err))
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-rutas-crema">

      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">

        <Link
          to="/turista"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-rutas-verde"
        >
          <ArrowLeft size={18} />
          Volver a mi panel
        </Link>

        <div className="mb-8">

          <span className="rounded-full bg-rutas-dorado/30 px-4 py-2 text-xs font-bold text-rutas-verde">
            Turismo comunitario
          </span>

          <h1 className="mt-5 text-3xl font-bold text-rutas-verde sm:text-4xl">
            Conviertete en prestador turistico
          </h1>

          <p className="mt-3 text-gray-600">
            Comparte tu cultura, tus servicios y tus
            experiencias con los visitantes de Ayacucho.
          </p>

        </div>

        {solicitudEnviada ? (

          <section className="rounded-2xl bg-white p-8 text-center shadow-sm">

            <CheckCircle
              size={64}
              className="mx-auto text-green-600"
            />

            <h2 className="mt-5 text-2xl font-bold text-rutas-verde">
              Solicitud registrada correctamente
            </h2>

            <p className="mt-4 text-gray-600">
              Tu emprendimiento ha sido registrado.
              El administrador debera evaluar tu solicitud.
            </p>

            <div className="my-6 rounded-xl bg-amber-50 p-4 text-amber-800">
              Estado de la solicitud: Pendiente
            </div>

            <p className="mb-6 text-sm text-gray-500">
              Podras acceder al panel del prestador cuando
              tu solicitud sea aprobada. Por ahora conservas
              tu rol de visitante.
            </p>

            <Link
              to="/turista"
              className="inline-flex rounded-xl bg-rutas-verde px-6 py-3 font-semibold text-white"
            >
              Volver a mi panel
            </Link>

          </section>

        ) : (

          <form
            onSubmit={enviarSolicitud}
            className="space-y-6 rounded-2xl bg-white p-6 shadow-sm sm:p-8"
          >

            <div className="flex items-center gap-3 border-b border-gray-200 pb-5">

              <Store
                size={30}
                className="text-rutas-terracota"
              />

              <h2 className="text-xl font-bold text-rutas-verde">
                Informacion del emprendimiento
              </h2>

            </div>

            <div>

              <label
                htmlFor="nombre_comercial"
                className="mb-2 block text-sm font-semibold"
              >
                Nombre comercial *
              </label>

              <input
                id="nombre_comercial"
                name="nombre_comercial"
                value={datos.nombre_comercial}
                onChange={actualizarCampo}
                minLength={3}
                maxLength={150}
                required
                placeholder="Ej. Artesanias de Ayacucho"
                className={claseCampo}
              />

            </div>

            <div>

              <label
                htmlFor="categoria"
                className="mb-2 block text-sm font-semibold"
              >
                Categoria *
              </label>

              <select
                id="categoria"
                name="categoria"
                value={datos.categoria}
                onChange={actualizarCampo}
                required
                className={claseCampo}
              >
                <option value="">
                  Selecciona una categoria
                </option>

                {categorias.map((categoria) => (
                  <option
                    key={categoria}
                    value={categoria}
                  >
                    {categoria}
                  </option>
                ))}
              </select>

            </div>

            <div>

              <label
                htmlFor="descripcion"
                className="mb-2 block text-sm font-semibold"
              >
                Descripcion
              </label>

              <textarea
                id="descripcion"
                name="descripcion"
                value={datos.descripcion}
                onChange={actualizarCampo}
                maxLength={2000}
                rows={5}
                placeholder="Describe tu emprendimiento y los servicios que ofreces."
                className={claseCampo}
              />

              <p className="mt-1 text-right text-xs text-gray-500">
                {datos.descripcion.length}/2000
              </p>

            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>

                <label
                  htmlFor="direccion"
                  className="mb-2 block text-sm font-semibold"
                >
                  Direccion comercial
                </label>

                <input
                  id="direccion"
                  name="direccion"
                  value={datos.direccion}
                  onChange={actualizarCampo}
                  maxLength={255}
                  placeholder="Distrito, provincia y direccion"
                  className={claseCampo}
                />

              </div>

              <div>

                <label
                  htmlFor="telefono_contacto"
                  className="mb-2 block text-sm font-semibold"
                >
                  Telefono de contacto
                </label>

                <input
                  id="telefono_contacto"
                  name="telefono_contacto"
                  type="tel"
                  value={datos.telefono_contacto}
                  onChange={actualizarCampo}
                  maxLength={16}
                  placeholder="+51987654321"
                  className={claseCampo}
                />

              </div>

            </div>

            <div>

              <label
                htmlFor="imagen_url"
                className="mb-2 block text-sm font-semibold"
              >
                URL de imagen del emprendimiento
              </label>

              <input
                id="imagen_url"
                name="imagen_url"
                type="url"
                value={datos.imagen_url}
                onChange={actualizarCampo}
                maxLength={2048}
                placeholder="https://ejemplo.com/imagen.jpg"
                className={claseCampo}
              />

              <p className="mt-2 text-xs text-gray-500">
                Campo opcional. Utiliza una imagen propia
                o autorizada.
              </p>

            </div>

            <section className="border-t border-gray-200 pt-6">

              <h3 className="mb-4 flex items-center gap-2 font-bold text-rutas-verde">
                <MapPin size={22} />
                Ubicacion geografica
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">

                <div>

                  <label
                    htmlFor="latitud"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Latitud
                  </label>

                  <input
                    id="latitud"
                    name="latitud"
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    value={datos.latitud}
                    onChange={actualizarCampo}
                    placeholder="-13.160000"
                    className={claseCampo}
                  />

                </div>

                <div>

                  <label
                    htmlFor="longitud"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Longitud
                  </label>

                  <input
                    id="longitud"
                    name="longitud"
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    value={datos.longitud}
                    onChange={actualizarCampo}
                    placeholder="-74.225000"
                    className={claseCampo}
                  />

                </div>

              </div>

              <button
                type="button"
                onClick={obtenerUbicacion}
                disabled={ubicando}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-rutas-verde px-4 py-3 font-semibold text-rutas-verde disabled:opacity-50"
              >
                <LocateFixed size={20} />

                {ubicando
                  ? 'Obteniendo ubicacion...'
                  : 'Usar mi ubicacion actual'}
              </button>

              <p className="mt-2 text-xs text-gray-500">
                Utiliza esta opcion solo si te encuentras
                en la ubicacion de tu emprendimiento.
                Las coordenadas son opcionales.
              </p>

              {errorUbicacion && (
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  {errorUbicacion}
                </p>
              )}

            </section>

            <div className="rounded-xl bg-rutas-crema p-5 text-sm text-gray-700">

              <p className="mb-2 font-bold text-rutas-verde">
                Proceso de aprobacion
              </p>

              <p>
                El administrador revisara los datos de tu
                emprendimiento antes de habilitar las
                funciones de prestador turistico.
              </p>

            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle
                  size={20}
                  className="shrink-0"
                />

                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={enviando || ubicando}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-rutas-verde px-6 py-4 font-bold text-white transition hover:bg-rutas-verde-oscuro disabled:opacity-50"
            >

              {enviando ? (
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              ) : (
                <Send size={20} />
              )}

              {enviando
                ? 'Enviando solicitud...'
                : 'Enviar solicitud'}

            </button>

          </form>

        )}

      </main>

      <Footer />

    </div>
  )
}
