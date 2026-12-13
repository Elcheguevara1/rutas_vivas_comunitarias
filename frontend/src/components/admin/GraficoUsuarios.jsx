
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'

import { Users } from 'lucide-react'

const configuracion = {
  visitante: {
    nombre: 'Visitantes',
    color: '#B87545',
  },
  prestador: {
    nombre: 'Prestadores',
    color: '#235743',
  },
  administrador: {
    nombre: 'Administradores',
    color: '#E7B65D',
  },
}

export default function GraficoUsuarios({
  datos = [],
}) {
  const distribucion = datos.map((item) => ({
    nombre:
      configuracion[item.rol]?.nombre ||
      item.rol,
    cantidad: Number(item.cantidad),
    color:
      configuracion[item.rol]?.color ||
      '#94A3B8',
  }))

  const total = distribucion.reduce(
    (suma, item) => suma + item.cantidad,
    0
  )

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="mb-4 flex items-center gap-3">
        <Users className="text-[#235743]" />

        <div>
          <h3 className="font-bold text-[#235743]">
            Distribucion de usuarios
          </h3>

          <p className="text-xs text-gray-500">
            Usuarios registrados por rol
          </p>
        </div>
      </div>

      {total > 0 ? (
        <>
          <div className="h-64 min-w-0">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={distribucion}
                  dataKey="cantidad"
                  nameKey="nombre"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={2}
                  stroke="none"
                >
                  {distribucion.map((item) => (
                    <Cell
                      key={item.nombre}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mb-4 text-center">
            <p className="text-3xl font-bold text-[#235743]">
              {total}
            </p>

            <p className="text-sm text-gray-500">
              Usuarios registrados
            </p>
          </div>

          <div className="space-y-3">
            {distribucion.map((item) => (
              <div
                key={item.nombre}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="text-sm text-gray-600">
                    {item.nombre}
                  </span>
                </div>

                <span className="text-sm font-semibold">
                  {item.cantidad}
                  {' · '}
                  {(
                    item.cantidad / total * 100
                  ).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex h-64 items-center justify-center text-sm text-gray-500">
          No existen usuarios registrados.
        </div>
      )}
    </section>
  )
}
