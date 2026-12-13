import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

export default function GraficoEvolucion({
  datos = [],
}) {
  const serie = datos.map((item) => ({
    ...item,
    fecha_corta: `${item.fecha.slice(8, 10)}/${item.fecha.slice(5, 7)}`,
    reservas: Number(item.reservas || 0),
    pendientes: Number(item.pendientes || 0),
    confirmadas: Number(item.confirmadas || 0),
    completadas: Number(item.completadas || 0),
  }));

  return (
    <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <h2 className="text-lg font-bold text-rutas-verde">
        Evolucion de reservas
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Distribucion diaria segun la fecha programada.
      </p>

      {serie.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          No hay datos para mostrar.
        </p>
      ) : (
        <div className="mt-6 h-[320px] w-full">

          <ResponsiveContainer width="100%" height="100%">

            <LineChart
              data={serie}
              margin={{
                top: 10,
                right: 10,
                left: -15,
                bottom: 5,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />

              <XAxis
                dataKey="fecha_corta"
                tick={{ fontSize: 11 }}
                minTickGap={20}
              />

              <YAxis
                allowDecimals={false}
                domain={[0, 'auto']}
                tick={{ fontSize: 11 }}
              />

              <Tooltip
                labelFormatter={(_, items) =>
                  items?.[0]?.payload?.fecha || ''
                }
              />

              <Legend />

              <Line
                type="monotone"
                dataKey="reservas"
                name="Total"
                stroke="#235743"
                strokeWidth={3}
                dot={false}
              />

              <Line
                type="monotone"
                dataKey="pendientes"
                name="Pendientes"
                stroke="#E7B65D"
                strokeWidth={2}
                dot={false}
              />

              <Line
                type="monotone"
                dataKey="confirmadas"
                name="Confirmadas"
                stroke="#2563EB"
                strokeWidth={2}
                dot={false}
              />

              <Line
                type="monotone"
                dataKey="completadas"
                name="Completadas"
                stroke="#B87545"
                strokeWidth={2}
                dot={false}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>
      )}

    </section>
  );
}
