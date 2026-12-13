
import { Ticket } from 'lucide-react'

import {
  formatearPrecio,
  formatearFecha,
} from '../../utils/formatos'

const estados = {
  pendiente: 'bg-amber-100 text-amber-800',
  confirmada: 'bg-green-100 text-green-800',
  completada: 'bg-blue-100 text-blue-800',
  cancelada: 'bg-gray-100 text-gray-700',
  rechazada: 'bg-red-100 text-red-800',
}

export default function TablaReservasRecientes({
  datos = [],
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="mb-5 flex items-center gap-3">
        <Ticket className="text-[#235743]" />

        <div>
          <h3 className="font-bold text-[#235743]">
            Ultimas reservas
          </h3>

          <p className="text-xs text-gray-500">
            Actividad reciente de toda la plataforma
          </p>
        </div>
      </div>

      {datos.length === 0 ? (
        <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
          No existen reservas registradas.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">

            <thead className="bg-[#F7F4EB] text-[#235743]">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Experiencia</th>
                <th className="p-3">Fecha programada</th>
                <th className="p-3">Personas</th>
                <th className="p-3">Importe</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {datos.map((reserva) => (
                <tr
                  key={reserva.id_reserva}
                  className="hover:bg-gray-50"
                >
                  <td className="p-3 font-semibold text-[#235743]">
                    #{reserva.id_reserva}
                  </td>

                  <td className="p-3">
                    <p className="font-medium text-gray-800">
                      {reserva.experiencia}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {reserva.prestador}
                    </p>
                  </td>

                  <td className="whitespace-nowrap p-3 text-gray-600">
                    {formatearFecha(
                      reserva.fecha_experiencia
                    )}
                  </td>

                  <td className="p-3">
                    {reserva.cantidad_personas}
                  </td>

                  <td className="whitespace-nowrap p-3 font-semibold">
                    {formatearPrecio(
                      reserva.monto_total
                    )}
                  </td>

                  <td className="p-3">
                    <span
                      className={`
                        rounded-full px-3 py-1
                        text-xs font-semibold capitalize
                        ${
                          estados[reserva.estado] ||
                          'bg-gray-100 text-gray-700'
                        }
                      `}
                    >
                      {reserva.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}
    </section>
  )
}
