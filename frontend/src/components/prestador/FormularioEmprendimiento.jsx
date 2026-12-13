
import { useState } from 'react'

import {
  Save,
  LocateFixed,
  AlertCircle,
  Image,
} from 'lucide-react'

import MapaEmprendimiento from './MapaEmprendimiento'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

const claseInput =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-rutas-verde focus:ring-1 focus:ring-rutas-verde'

function Campo({ titulo, children }) {
  return (
    <label className="block space-y-2">

      <span className="text-sm font-semibold text-gray-700">
        {titulo}
      </span>

      {children}

    </label>
  )
}

function datosIniciales(prestador) {
  return {
    nombre_comercial: prestador.nombre_comercial || '',
    descripcion: prestador.descripcion || '',
    categoria: prestador.categoria || '',
    direccion: prestador.direccion || '',
    telefono_contacto: prestador.telefono_contacto || '',
    latitud: String(prestador.latitud ?? ''),
    longitud: String(prestador.longitud ?? ''),
    imagen_url: prestador.imagen_url || '',
  }
}

export default function FormularioEmprendimiento({
  prestador,
  onGuardar,
}) {
  const [formulario, setFormulario] = useState(
    () => datosIniciales(prestador)
  )

  const [guardando, setGuardando] = useState(false)
  const [localizando, setLocalizando] = useState(false)
  const [error, setError] = useState('')

  function cambiarCampo(evento) {
    const { name, value } = evento.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  function seleccionarUbicacion(latitud, longitud) {
    setFormulario((anterior) => ({
      ...anterior,
      latitud: String(latitud),
      longitud: String(longitud),
    }))
  }

  function obtenerUbicacion() {
    setError('')

    if (!navigator.geolocation) {
      setError(
        'El navegador no admite geolocalizacion.'
      )
      return
    }

    setLocalizando(true)

    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        seleccionarUbicacion(
          Number(posicion.coords.latitude.toFixed(6)),
          Number(posicion.coords.longitude.toFixed(6))
        )

        setLocalizando(false)
      },

      () => {
        setError(
          'No se pudo obtener la ubicacion. Revisa los permisos del navegador.'
        )

        setLocalizando(false)
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    )
  }

  async function guardar(evento) {
    evento.preventDefault()

    if (guardando || localizando) return

    setError('')

    const nombre =
      formulario.nombre_comercial.trim()

    const categoria =
      formulario.categoria.trim()

    const telefono =
      formulario.telefono_contacto.trim()

    const imagen =
      formulario.imagen_url.trim()

    if (nombre.length < 3 || nombre.length > 150) {
      setError(
        'El nombre comercial debe tener entre 3 y 150 caracteres.'
      )
      return
    }

    if (categoria.length < 3 || categoria.length > 80) {
      setError(
        'La categoria debe tener entre 3 y 80 caracteres.'
      )
      return
    }

    if (
      telefono &&
      !/^\+?[0-9]{7,15}$/.test(telefono)
    ) {
      setError(
        'Ingresa un telefono de contacto valido.'
      )
      return
    }

    if (imagen) {
      try {
        const url = new URL(imagen)

        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error('URL invalida')
        }
      } catch {
        setError(
          'La imagen debe tener una URL HTTP o HTTPS valida.'
        )
        return
      }
    }

    const datos = {
      nombre_comercial: nombre,
      descripcion: formulario.descripcion.trim(),
      categoria,
      direccion: formulario.direccion.trim(),
      telefono_contacto: telefono,
      imagen_url: imagen,
    }

    const tieneLatitud =
      formulario.latitud.trim() !== ''

    const tieneLongitud =
      formulario.longitud.trim() !== ''

    if (tieneLatitud !== tieneLongitud) {
      setError(
        'Debes proporcionar ambas coordenadas.'
      )
      return
    }

    if (tieneLatitud && tieneLongitud) {
      const latitud = Number(formulario.latitud)
      const longitud = Number(formulario.longitud)

      if (
        !Number.isFinite(latitud) ||
        !Number.isFinite(longitud) ||
        latitud < -90 ||
        latitud > 90 ||
        longitud < -180 ||
        longitud > 180
      ) {
        setError('Las coordenadas no son validas.')
        return
      }

      datos.latitud = latitud
      datos.longitud = longitud

    } else if (
      prestador.latitud != null ||
      prestador.longitud != null
    ) {
      setError(
        'Por ahora no se permite eliminar una ubicacion existente.'
      )
      return
    }

    setGuardando(true)

    try {
      await onGuardar(datos)
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form
      onSubmit={guardar}
      className="space-y-6 rounded-2xl bg-white p-6 shadow-sm"
    >

      <h2 className="text-2xl font-bold text-rutas-verde">
        Informacion comercial
      </h2>

      {error && (
        <div
          role="alert"
          className="flex gap-2 rounded-xl bg-red-100 p-4 text-red-800"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <fieldset
        disabled={guardando}
        className="space-y-5"
      >

        <div className="grid gap-5 md:grid-cols-2">

          <Campo titulo="Nombre comercial *">
            <input
              name="nombre_comercial"
              value={formulario.nombre_comercial}
              onChange={cambiarCampo}
              minLength={3}
              maxLength={150}
              required
              className={claseInput}
            />
          </Campo>

          <Campo titulo="Categoria turistica *">
            <input
              name="categoria"
              value={formulario.categoria}
              onChange={cambiarCampo}
              minLength={3}
              maxLength={80}
              required
              className={claseInput}
            />
          </Campo>

        </div>

        <Campo titulo="Descripcion del emprendimiento">

          <textarea
            name="descripcion"
            value={formulario.descripcion}
            onChange={cambiarCampo}
            rows={5}
            maxLength={2000}
            className={claseInput}
          />

          <span className="text-xs text-gray-500">
            {formulario.descripcion.length}/2000 caracteres
          </span>

        </Campo>

        <div className="grid gap-5 md:grid-cols-2">

          <Campo titulo="Direccion comercial">
            <input
              name="direccion"
              value={formulario.direccion}
              onChange={cambiarCampo}
              maxLength={255}
              className={claseInput}
            />
          </Campo>

          <Campo titulo="Telefono de contacto">
            <input
              type="tel"
              name="telefono_contacto"
              value={formulario.telefono_contacto}
              onChange={cambiarCampo}
              maxLength={20}
              className={claseInput}
            />
          </Campo>

        </div>

        <div className="space-y-4 border-t pt-6">

          <h3 className="text-xl font-bold text-rutas-verde">
            Imagen del emprendimiento
          </h3>

          <Campo titulo="URL de la imagen">

            <input
              type="url"
              name="imagen_url"
              value={formulario.imagen_url}
              onChange={cambiarCampo}
              maxLength={2048}
              placeholder="https://ejemplo.com/imagen.jpg"
              className={claseInput}
            />

          </Campo>

          <div className="flex h-52 items-center justify-center overflow-hidden rounded-2xl bg-rutas-crema">

            {/^https?:\/\//i.test(
              formulario.imagen_url.trim()
            ) ? (
              <img
                key={formulario.imagen_url}
                src={formulario.imagen_url.trim()}
                alt="Vista previa del emprendimiento"
                className="h-full w-full object-contain"
                onError={(evento) => {
                  evento.currentTarget.src =
                    '/images/branding/placeholder.svg'
                }}
              />
            ) : (
              <div className="text-center text-gray-500">

                <Image
                  size={40}
                  className="mx-auto mb-2"
                />

                Vista previa de imagen

              </div>
            )}

          </div>

        </div>

        <div className="space-y-4 border-t pt-6">

          <h3 className="text-xl font-bold text-rutas-verde">
            Ubicacion geografica
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">

            <Campo titulo="Latitud">
              <input
                type="number"
                step="any"
                min="-90"
                max="90"
                name="latitud"
                value={formulario.latitud}
                onChange={cambiarCampo}
                className={claseInput}
              />
            </Campo>

            <Campo titulo="Longitud">
              <input
                type="number"
                step="any"
                min="-180"
                max="180"
                name="longitud"
                value={formulario.longitud}
                onChange={cambiarCampo}
                className={claseInput}
              />
            </Campo>

          </div>

          <button
            type="button"
            onClick={obtenerUbicacion}
            disabled={localizando || guardando}
            className="flex items-center justify-center gap-2 rounded-xl border border-rutas-verde px-5 py-3 font-semibold text-rutas-verde disabled:opacity-50"
          >
            <LocateFixed size={20} />

            {localizando
              ? 'Obteniendo ubicacion...'
              : 'Obtener mi ubicacion'}
          </button>

          <MapaEmprendimiento
            latitud={formulario.latitud}
            longitud={formulario.longitud}
            onSeleccionar={(latitud, longitud) => {
              if (!guardando && !localizando) {
                seleccionarUbicacion(
                  latitud,
                  longitud
                )
              }
            }}
          />

        </div>

      </fieldset>

      <div className="flex flex-wrap gap-3 border-t pt-5">

        <button
          type="submit"
          disabled={guardando || localizando}
          className="flex items-center justify-center gap-2 rounded-xl bg-rutas-verde px-6 py-3 font-semibold text-white disabled:opacity-50"
        >
          <Save size={20} />

          {guardando
            ? 'Guardando cambios...'
            : 'Guardar cambios'}
        </button>

        <button
          type="button"
          disabled={guardando || localizando}
          onClick={() => {
            setFormulario(datosIniciales(prestador))
            setError('')
          }}
          className="rounded-xl border px-6 py-3 font-semibold text-gray-600 disabled:opacity-50"
        >
          Restablecer
        </button>

      </div>

    </form>
  )
}
