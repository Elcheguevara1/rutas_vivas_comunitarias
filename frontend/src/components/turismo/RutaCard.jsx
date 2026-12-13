import { Link } from 'react-router-dom'
import { MapPin, Clock, Route } from 'lucide-react'
import { obtenerImagenRuta } from '../../config/imagenes'

export default function RutaCard({ ruta }) {
  const horas = Math.floor(ruta.duracion_minutos / 60)
  const minutos = ruta.duracion_minutos % 60

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl">

      <div className="relative">
        <img
          src={obtenerImagenRuta(ruta)}
          alt={ruta.nombre}
          loading="lazy"
          onError={(evento) => {
            evento.currentTarget.onerror = null
            evento.currentTarget.src =
              '/images/branding/placeholder.svg'
          }}
          className="h-56 w-full object-cover"
        />

        <span className="absolute left-4 top-4 rounded-full bg-rutas-verde px-3 py-1 text-xs font-bold text-white">
          {ruta.categoria}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">

        <h3 className="text-xl font-bold text-rutas-verde">
          {ruta.nombre}
        </h3>

        <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
          <MapPin size={16} />
          {ruta.distrito}, {ruta.departamento}
        </p>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-gray-600">
          {ruta.descripcion}
        </p>

        <div className="mt-5 flex flex-wrap gap-4 border-t border-gray-100 pt-4 text-sm">

          <span className="flex items-center gap-1">
            <Route size={17} />
            {Number(ruta.distancia_km)} km
          </span>

          <span className="flex items-center gap-1">
            <Clock size={17} />
            {horas > 0 && `${horas} h `}
            {minutos > 0 && `${minutos} min`}
          </span>

        </div>

        <p className="mt-3 text-sm capitalize text-rutas-terracota">
          Dificultad: {ruta.dificultad}
        </p>

        <Link
          to={`/rutas/${ruta.id_ruta}`}
          className="mt-5 rounded-xl bg-rutas-verde px-4 py-3 text-center font-semibold text-white hover:bg-rutas-verde-oscuro"
        >
          Ver detalles de la ruta
        </Link>

      </div>
    </article>
  )
}
