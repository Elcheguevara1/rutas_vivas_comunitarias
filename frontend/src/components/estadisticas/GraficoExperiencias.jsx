import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

export default function GraficoExperiencias({
  datos = [],
}) {
  const serie = datos.slice(0, 10).map((item) => ({
    ...item,
    nombre: item.titulo.length > 25
      ? `${item.titulo.slice(0, 25)}...`
      : item.titulo,
    reservas_totales: Number(item.reservas_totales || 0),
    reservas_confirmadas: Number(
      item.reservas_confirmadas || 0,
    ),
  }));

  return (
    <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <h2 className="text-lg font-bold text-rutas-verde">
        Experiencias mas reservadas
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Ranking de las primeras diez experiencias.
      </p>

      {serie.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          Todavia no existen experiencias registradas.
        </p>
      ) : (
        <div
          className="mt-6 w-full"
          style={{
            height: Math.max(240, serie.length * 65),
          }}
        >

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={serie}
              layout="vertical"
              margin={{
                top: 5,
                right: 15,
                left: 0,
                bottom: 5,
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
                width={115}
                tick={{ fontSize: 10 }}
              />

              <Tooltip
                labelFormatter={(_, items) =>
                  items?.[0]?.payload?.titulo || ''
                }
              />

              <Legend />

              <Bar
                dataKey="reservas_totales"
                name="Solicitudes"
                fill="#235743"
                radius={[0, 5, 5, 0]}
              />

              <Bar
                dataKey="reservas_confirmadas"
                name="Confirmadas o completadas"
                fill="#E7B65D"
                radius={[0, 5, 5, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>
      )}

    </section>
  );
}
