export default function IndicadorAdminCard({
  titulo,
  valor,
  icono: Icono,
  color = 'text-rutas-verde',
}) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm font-medium text-gray-500">
            {titulo}
          </p>

          <p className={`mt-2 text-3xl font-bold ${color}`}>
            {valor}
          </p>
        </div>

        <div className={`rounded-xl bg-rutas-crema p-3 ${color}`}>
          <Icono size={26} />
        </div>

      </div>

    </article>
  )
}
