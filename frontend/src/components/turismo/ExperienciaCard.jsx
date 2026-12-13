import { Link } from 'react-router-dom'

import {
  Clock,
  Store,
  ArrowRight,
} from 'lucide-react'

import {
  formatearPrecio,
  formatearDuracion,
  obtenerImagenExperiencia,
} from '../../utils/formatos'

export default function ExperienciaCard({ experiencia }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

      <div className="relative">

        <img
          src={obtenerImagenExperiencia(experiencia)}
          alt={experiencia.titulo}
          loading="lazy"
          onError={(evento) => {
            evento.currentTarget.onerror = null
            evento.currentTarget.src =
              '/images/branding/placeholder.svg'
          }}
          className="h-56 w-full object-cover"
        />

        <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-rutas-verde shadow">
          {experiencia.categoria}
        </span>

      </div>

      <div className="flex flex-1 flex-col p-6">

        <h3 className="text-xl font-bold text-rutas-verde">
          {experiencia.titulo}
        </h3>

        <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
          <Store size={17} />
          {experiencia.nombre_comercial}
        </p>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-gray-600">
          {experiencia.descripcion}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">

          <div>

            <p className="text-2xl font-bold text-rutas-verde">
              {formatearPrecio(experiencia.precio)}
            </p>

            <p className="text-xs text-gray-500">
              Por persona
            </p>

          </div>

          <span className="flex items-center gap-2 text-sm text-gray-600">
            <Clock size={18} />
            {formatearDuracion(experiencia.duracion_minutos)}
          </span>

        </div>

        <Link
          to={`/experiencias/${experiencia.id_experiencia}`}
          className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-rutas-verde px-5 py-3 font-bold text-white transition hover:opacity-90"
        >
          Ver experiencia
          <ArrowRight size={19} />
        </Link>

      </div>

    </article>
  )
}
