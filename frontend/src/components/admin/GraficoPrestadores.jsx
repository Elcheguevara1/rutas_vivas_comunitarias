
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'

import { Store } from 'lucide-react'

const configuracion = {
  aprobado: {
    nombre: 'Aprobados',
    color: '#235743',
  },
  pendiente: {
    nombre: 'Pendientes',
    color: '#E7B65D',
  },
  rechazado: {
    nombre: 'Rechazados',
    color: '#DC6262',
  },
  suspendido: {
    nombre: 'Suspendidos',
    color: '#94A3B8',
  },
}

export default function GraficoPrestadores({
  datos = [],
}) {
  const distribucion = datos.map((item) => ({
    nombre:
      configuracion[item.estado]?.nombre ||
      item.estado,
    cantidad: Number(item.cantidad),
    color:
      configuracion[item.estado]?.color ||
      '#94A3B8',
  }))

  const total = distribucion.reduce(
    (suma, item) => suma + item.cantidad,
    0
  )

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="mb-4 flex items-center gap-3">
        <Store className="text-[#235743]" />

        <div>
          <h3 className="font-bold text-[#235743]">
            Estado de los prestadores
          </h3>

          <p className="text-xs text-gray-500">
            Emprendimientos registrados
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
              <BarChart
                data={distribucion}
                layout="vertical"
                margin={{
                  top: 10,
                  right: 15,
                  left: 5,
                  bottom: 10,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                />

                <YAxis
                  type="category"
                  dataKey="nombre"
                  width={90}
                  tick={{ fontSize: 12 }}
                />

                <Tooltip />

                <Bar
                  dataKey="cantidad"
                  name="Prestadores"
                  radius={[0, 6, 6, 0]}
                  barSize={26}
                >
                  {distribucion.map((item) => (
                    <Cell
                      key={item.nombre}
                      fill={item.color}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {distribucion.map((item) => (
              <div
                key={item.nombre}
                className="rounded-xl bg-gray-50 p-3"
              >
                <p className="text-xs text-gray-500">
                  {item.nombre}
                </p>

                <p
                  className="text-2xl font-bold"
                  style={{ color: item.color }}
                >
                  {item.cantidad}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex h-64 items-center justify-center text-sm text-gray-500">
          No existen prestadores registrados.
        </div>
      )}
    </section>
  )
}
