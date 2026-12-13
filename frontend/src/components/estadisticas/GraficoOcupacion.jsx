import { Users } from 'lucide-react';

export default function GraficoOcupacion({
  datos = [],
}) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <h2 className="text-lg font-bold text-rutas-verde">
        Ocupacion por experiencia
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Cupos comprometidos respecto a la capacidad
        total del periodo.
      </p>

      <div className="mt-6 space-y-5">

        {datos.length === 0 && (
          <p className="py-8 text-center text-gray-500">
            No existen experiencias registradas.
          </p>
        )}

        {datos.map((item) => {
          const capacidad = Number(item.capacidad || 0);

          const comprometidos = Number(
            item.comprometidos || 0,
          );

          const disponibles = Number(
            item.disponibles || 0,
          );

          const porcentaje = Number(
            item.ocupacion_porcentaje || 0,
          );

          const ancho = Math.min(
            100,
            Math.max(0, porcentaje),
          );

          return (
            <article
              key={item.id_experiencia}
              className="rounded-xl border border-gray-100 p-4"
            >

              <div className="flex items-start justify-between gap-3">

                <h3 className="font-semibold text-gray-800">
                  {item.titulo}
                </h3>

                <span className="font-bold text-rutas-verde">
                  {porcentaje.toFixed(2)}%
                </span>

              </div>

              <div
                role="progressbar"
                aria-label={`Ocupacion de ${item.titulo}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={ancho}
                className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100"
              >

                <div
                  className="h-full rounded-full bg-rutas-verde transition-all duration-500"
                  style={{ width: `${ancho}%` }}
                />

              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">

                <div>
                  <p className="font-bold text-gray-800">
                    {capacidad}
                  </p>
                  <p className="text-xs text-gray-500">
                    Capacidad
                  </p>
                </div>

                <div>
                  <p className="font-bold text-rutas-verde">
                    {comprometidos}
                  </p>
                  <p className="text-xs text-gray-500">
                    Comprometidos
                  </p>
                </div>

                <div>
                  <p className="font-bold text-blue-700">
                    {disponibles}
                  </p>
                  <p className="text-xs text-gray-500">
                    Disponibles
                  </p>
                </div>

              </div>

              <p className="mt-3 flex items-center gap-2 text-xs text-gray-500">

                <Users size={15} />

                {capacidad === 0
                  ? 'Sin horarios en este periodo'
                  : `${comprometidos} de ${capacidad} cupos comprometidos`}

              </p>

            </article>
          );
        })}

      </div>

    </section>
  );
}
