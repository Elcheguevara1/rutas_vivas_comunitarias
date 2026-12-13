export default function IndicadorEstadistico({
  titulo,
  valor,
  descripcion,
  icono: Icono,
  variante = 'verde',
}) {
  const estilos = {
    verde: 'bg-green-50 text-rutas-verde',
    dorado: 'bg-amber-50 text-amber-700',
    terracota: 'bg-orange-50 text-rutas-terracota',
    azul: 'bg-blue-50 text-blue-700',
    rojo: 'bg-red-50 text-red-700',
    gris: 'bg-gray-100 text-gray-600',
  };

  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">

      <div className="mb-4 flex items-start justify-between gap-3">

        <div
          className={`rounded-xl p-3 ${
            estilos[variante] || estilos.verde
          }`}
        >
          {Icono && <Icono size={24} aria-hidden="true" />}
        </div>

      </div>

      <p className="text-sm font-medium text-gray-500">
        {titulo}
      </p>

      <p className="mt-2 break-words text-2xl font-bold text-rutas-verde sm:text-3xl">
        {valor}
      </p>

      {descripcion && (
        <p className="mt-2 text-xs leading-relaxed text-gray-500">
          {descripcion}
        </p>
      )}

    </article>
  );
}
