
import { Link } from 'react-router-dom'

import {
  Store,
  CheckCircle,
  Clock,
  ArrowRight,
} from 'lucide-react'

import {
  formatearFecha,
} from '../../utils/formatos'

export default function SolicitudesPendientes({
  datos = [],
  total = 0,
}) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Store className="text-[#235743]" />

          <div>
            <h3 className="font-bold text-[#235743]">
              Solicitudes pendientes
            </h3>

            <p className="text-xs text-gray-500">
              Emprendimientos por evaluar
            </p>
          </div>
        </div>

        <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800">
          {total}
        </span>
      </div>

      {datos.length === 0 ? (
        <div className="rounded-xl bg-green-50 p-6 text-center">

          <CheckCircle
            size={40}
            className="mx-auto mb-3 text-[#235743]"
          />

          <p className="font-semibold text-[#235743]">
            Todo al dia
          </p>

          <p className="mt-2 text-sm text-gray-600">
            No existen solicitudes pendientes
            de aprobacion.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {datos.map((prestador) => (
            <article
              key={prestador.id_prestador}
              className="rounded-xl border border-gray-100 p-4"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-amber-50 p-2">
                  <Clock
                    size={20}
                    className="text-amber-600"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-gray-800">
                    {prestador.nombre_comercial}
                  </h4>

                  <p className="mt-1 text-sm text-gray-500">
                    {prestador.categoria}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    Solicitud:
                    {' '}
                    {formatearFecha(
                      prestador.fecha_registro
                    )}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Link
        to="/admin/prestadores"
        className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#235743] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#193E30]"
      >
        Gestionar prestadores

        <ArrowRight size={18} />
      </Link>

    </section>
  )
}
