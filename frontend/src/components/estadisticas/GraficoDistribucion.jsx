import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
} from 'recharts';

const ESTADOS = {
  pendiente: {
    nombre: 'Pendientes',
    color: '#E7B65D',
  },
  confirmada: {
    nombre: 'Confirmadas',
    color: '#235743',
  },
  completada: {
    nombre: 'Completadas',
    color: '#2563EB',
  },
  cancelada: {
    nombre: 'Canceladas',
    color: '#9CA3AF',
  },
  rechazada: {
    nombre: 'Rechazadas',
    color: '#B85C5C',
  },
};

export default function GraficoDistribucion({
  datos = [],
}) {
  const serie = datos.map((item) => ({
    estado: item.estado,
    nombre: ESTADOS[item.estado]?.nombre || item.estado,
    cantidad: Number(item.cantidad || 0),
    fill: ESTADOS[item.estado]?.color || '#9CA3AF',
  }));

  const total = serie.reduce(
    (suma, item) => suma + item.cantidad,
    0,
  );

  return (
    <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <h2 className="text-lg font-bold text-rutas-verde">
        Distribucion de reservas
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Estado actual de las reservas del periodo.
      </p>

      <div className="relative mt-4 h-[260px]">

        {total === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-500">
            No existen reservas en este periodo.
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={serie.filter((item) => item.cantidad > 0)}
                  dataKey="cantidad"
                  nameKey="nombre"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={2}
                  stroke="none"
                />

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

              <span className="text-3xl font-bold text-rutas-verde">
                {total}
              </span>

              <span className="text-xs text-gray-500">
                Reservas
              </span>

            </div>
          </>
        )}

      </div>

      <div className="space-y-3">

        {serie.map((item) => (
          <div
            key={item.estado}
            className="flex items-center justify-between gap-2 text-sm"
          >

            <div className="flex items-center gap-2">

              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.fill }}
              />

              <span className="text-gray-600">
                {item.nombre}
              </span>

            </div>

            <span className="font-semibold text-gray-800">
              {item.cantidad}
              {' '}
              ({total > 0
                ? (item.cantidad / total * 100).toFixed(1)
                : '0.0'}%)
            </span>

          </div>
        ))}

      </div>

    </section>
  );
}
