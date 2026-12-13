import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Save, AlertCircle } from 'lucide-react'

import { obtenerMensajeError } from '../../services/auth.service'

const categorias = [
  'Religioso',
  'Cultural',
  'Artesanal',
  'Naturaleza',
  'Aventura',
  'Historica',
  'Gastronomia',
  'Turismo comunitario',
  'Otros',
]

const claseCampo =
  'w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-rutas-verde focus:ring-2 focus:ring-rutas-verde/20'

export default function FormularioExperiencia({
  experiencia,
  onGuardar,
}) {
  const [datos, setDatos] = useState({
    titulo: experiencia?.titulo ?? '',
    descripcion: experiencia?.descripcion ?? '',
    categoria: experiencia?.categoria ?? '',
    precio: experiencia?.precio ?? '',
    duracion_minutos: experiencia?.duracion_minutos ?? '',
    imagen_url: experiencia?.imagen_url ?? '',
  })

  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  function actualizarCampo(evento) {
    const { name, value } = evento.target

    setDatos((anterior) => ({
      ...anterior,
      [name]: value,
    }))

    setError('')
  }

  async function guardar(evento) {
    evento.preventDefault()

    if (guardando) return

    setError('')

    const titulo = datos.titulo.trim()
    const descripcion = datos.descripcion.trim()
    const categoria = datos.categoria.trim()
    const imagen = datos.imagen_url.trim()
    const precio = Number(datos.precio)
    const duracion = Number(datos.duracion_minutos)

    if (titulo.length < 3 || titulo.length > 150) {
      setError('El titulo debe tener entre 3 y 150 caracteres.')
      return
    }

    if (descripcion.length < 10 || descripcion.length > 3000) {
      setError('La descripcion debe tener entre 10 y 3000 caracteres.')
      return
    }

    if (
      String(datos.precio).trim() === '' ||
      !Number.isFinite(precio) ||
      precio < 0 ||
      precio > 99999999.99 ||
      Math.abs(precio * 100 - Math.round(precio * 100)) > 0.00001
    ) {
      setError('Ingresa un precio valido con hasta dos decimales.')
      return
    }

    if (
      !Number.isInteger(duracion) ||
      duracion < 1 ||
      duracion > 10080
    ) {
      setError('La duracion debe estar entre 1 y 10080 minutos.')
      return
    }

    if (categoria && (categoria.length < 3 || categoria.length > 80)) {
      setError('La categoria debe tener entre 3 y 80 caracteres.')
      return
    }

    if (imagen) {
      try {
        const url = new URL(imagen)

        if (
          !['http:', 'https:'].includes(url.protocol) ||
          imagen.length > 2048
        ) {
          throw new Error('URL no valida')
        }
      } catch {
        setError('Ingresa una URL HTTP o HTTPS valida.')
        return
      }
    }

    const payload = {
      titulo,
      descripcion,
      precio,
      duracion_minutos: duracion,
    }

    if (categoria) payload.categoria = categoria
    if (imagen) payload.imagen_url = imagen

    setGuardando(true)

    try {
      await onGuardar(payload)
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form
      onSubmit={guardar}
      className="space-y-6 rounded-2xl bg-white p-6 shadow-sm sm:p-8"
    >
      <div>
        <label htmlFor="titulo" className="mb-2 block font-semibold">
          Titulo de la experiencia *
        </label>

        <input
          id="titulo"
          name="titulo"
          value={datos.titulo}
          onChange={actualizarCampo}
          required
          minLength={3}
          maxLength={150}
          placeholder="Ej. Taller de cocina tradicional ayacuchana"
          className={claseCampo}
        />
      </div>

      <div>
        <label htmlFor="descripcion" className="mb-2 block font-semibold">
          Descripcion *
        </label>

        <textarea
          id="descripcion"
          name="descripcion"
          value={datos.descripcion}
          onChange={actualizarCampo}
          required
          minLength={10}
          maxLength={3000}
          rows={6}
          className={claseCampo}
          placeholder="Describe las actividades incluidas en la experiencia."
        />

        <p className="mt-1 text-right text-xs text-gray-500">
          {datos.descripcion.length}/3000
        </p>
      </div>

      <div>
        <label htmlFor="categoria" className="mb-2 block font-semibold">
          Categoria
        </label>

        <input
          id="categoria"
          name="categoria"
          list="categorias-experiencia"
          value={datos.categoria}
          onChange={actualizarCampo}
          maxLength={80}
          className={claseCampo}
          placeholder="Selecciona o escribe una categoria"
        />

        <datalist id="categorias-experiencia">
          {categorias.map((categoria) => (
            <option key={categoria} value={categoria} />
          ))}
        </datalist>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="precio" className="mb-2 block font-semibold">
            Precio por persona (S/) *
          </label>

          <input
            id="precio"
            name="precio"
            type="number"
            min="0"
            max="99999999.99"
            step="0.01"
            required
            value={datos.precio}
            onChange={actualizarCampo}
            className={claseCampo}
            placeholder="65.00"
          />
        </div>

        <div>
          <label htmlFor="duracion_minutos" className="mb-2 block font-semibold">
            Duracion en minutos *
          </label>

          <input
            id="duracion_minutos"
            name="duracion_minutos"
            type="number"
            min="1"
            max="10080"
            step="1"
            required
            value={datos.duracion_minutos}
            onChange={actualizarCampo}
            className={claseCampo}
            placeholder="150"
          />
        </div>
      </div>

      <div>
        <label htmlFor="imagen_url" className="mb-2 block font-semibold">
          URL de la imagen
        </label>

        <input
          id="imagen_url"
          name="imagen_url"
          type="url"
          value={datos.imagen_url}
          onChange={actualizarCampo}
          maxLength={2048}
          className={claseCampo}
          placeholder="https://ejemplo.com/imagen.jpg"
        />

        <p className="mt-2 text-xs text-gray-500">
          Utiliza una imagen propia o autorizada.
          {experiencia && ' Si dejas vacio un campo opcional, se conservara su valor anterior.'}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t pt-6">
        <Link
          to="/prestador/experiencias"
          className="rounded-xl border px-6 py-3 font-semibold text-gray-600"
        >
          Cancelar
        </Link>

        <button
          type="submit"
          disabled={guardando}
          className="flex items-center gap-2 rounded-xl bg-rutas-verde px-6 py-3 font-bold text-white disabled:opacity-50"
        >
          <Save size={20} />

          {guardando
            ? 'Guardando...'
            : experiencia
              ? 'Guardar cambios'
              : 'Registrar experiencia'}
        </button>
      </div>
    </form>
  )
}
