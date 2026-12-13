import { Link } from 'react-router-dom'
import { Pencil, Clock, Eye, EyeOff } from 'lucide-react'

import {
  formatearPrecio,
  formatearDuracion,
  obtenerImagenExperiencia,
} from '../../utils/formatos'

export default function ExperienciaGestionCard({
  experiencia,
  onCambiarEstado,
  procesando,
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm">

      <img
        src={obtenerImagenExperiencia(experiencia)}
        alt={experiencia.titulo}
        loading="lazy"
        className="h-52 w-full object-cover"
        onError={(evento) => {
          const imagen = evento.currentTarget

          if (!imagen.src.endsWith('/images/branding/placeholder.svg')) {
            imagen.src = '/images/branding/placeholder.svg'
          }
        }}
      />

      <div className="flex flex-1 flex-col p-5">

        <div className="mb-3 flex items-center justify-between gap-2">

          <span className="text-xs font-semibold text-rutas-terracota">
            {experiencia.categoria || 'Sin categoria'}
          </span>

          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
            experiencia.activo
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-200 text-gray-700'
          }`}>
            {experiencia.activo ? 'Publicada' : 'Inactiva'}
          </span>

        </div>

        <h2 className="text-xl font-bold text-rutas-verde">
          {experiencia.titulo}
        </h2>

        <p className="my-3 line-clamp-3 text-sm text-gray-600">
          {experiencia.descripcion}
        </p>

        <div className="mb-5 flex items-center justify-between gap-2">

          <p className="text-xl font-bold text-rutas-verde">
            {formatearPrecio(experiencia.precio)}
          </p>

          <span className="flex items-center gap-1 text-sm text-gray-500">
            <Clock size={16} />
            {formatearDuracion(experiencia.duracion_minutos)}
          </span>

        </div>

        <div className="mt-auto space-y-3 border-t pt-4">

          <Link
            to={`/prestador/experiencias/${experiencia.id_experiencia}/editar`}
            className="flex items-center justify-center gap-2 rounded-xl bg-rutas-verde px-4 py-3 font-semibold text-white"
          >
            <Pencil size={18} />
            Editar experiencia
          </Link>

          <button
            type="button"
            disabled={procesando}
            onClick={() => onCambiarEstado(experiencia)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 font-semibold disabled:opacity-50 ${
              experiencia.activo
                ? 'border-red-300 text-red-700'
                : 'border-rutas-verde text-rutas-verde'
            }`}
          >
            {experiencia.activo
              ? <EyeOff size={18} />
              : <Eye size={18} />}

            {experiencia.activo
              ? 'Desactivar experiencia'
              : 'Publicar experiencia'}
          </button>

        </div>
      </div>
    </article>
  )
}
