import {
  CalendarDays,
  Clock,
  Users,
  Pencil,
  Eye,
  EyeOff,
} from 'lucide-react'

import { formatearFecha } from '../../utils/formatos'

export default function DisponibilidadCard({
  horario,
  onEditar,
  onCambiarEstado,
  procesando,
}) {
  const total = Number(horario.cupos_totales)
  const disponibles = Number(horario.cupos_disponibles)
  const comprometidos = Number(horario.cupos_comprometidos)

  const porcentaje = total > 0
    ? Math.max(0, Math.min(100, disponibles / total * 100))
    : 0

  const estado = horario.vencido
    ? 'Vencido'
    : !horario.activo
      ? 'Inactivo'
      : !horario.experiencia_activa
        ? 'Experiencia inactiva'
        : disponibles === 0
          ? 'Agotado'
          : 'Disponible'

  return (
    <article className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">

      <div className="flex flex-wrap items-center justify-between gap-2">

        <div className="flex items-center gap-2 font-bold text-rutas-verde">
          <CalendarDays size={20} />
          {formatearFecha(horario.fecha)}
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
          horario.reservable
            ? 'bg-green-100 text-green-800'
            : 'bg-gray-100 text-gray-700'
        }`}>
          {estado}
        </span>

      </div>

      <p className="flex items-center gap-2 text-sm text-gray-600">
        <Clock size={17} />
        {horario.hora_inicio} - {horario.hora_fin}
      </p>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ['Capacidad', total],
          ['Libres', disponibles],
          ['Comprometidos', comprometidos],
        ].map(([titulo, valor]) => (
          <div key={titulo} className="rounded-xl bg-rutas-crema p-3">
            <p className="text-xs text-gray-600">{titulo}</p>
            <p className="text-xl font-bold text-rutas-verde">{valor}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2">
            <Users size={16} />
            Cupos no comprometidos
          </span>
          <span>{disponibles}/{total}</span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-rutas-verde"
            style={{ width: `${porcentaje}%` }}
          />
        </div>
      </div>

      {horario.tiene_reservas && (
        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          Este horario tiene historial de reservas.
          No se permite modificar su fecha ni sus horas.
        </p>
      )}

      <div className="grid gap-2 border-t pt-4 sm:grid-cols-2">

        <button
          type="button"
          onClick={() => onEditar(horario)}
          disabled={procesando || horario.vencido}
          className="flex items-center justify-center gap-2 rounded-xl bg-rutas-verde px-4 py-3 font-semibold text-white disabled:opacity-50"
        >
          <Pencil size={17} />
          Editar
        </button>

        <button
          type="button"
          onClick={() => onCambiarEstado(horario)}
          disabled={
            procesando ||
            (!horario.activo &&
              (horario.vencido || !horario.experiencia_activa))
          }
          className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 font-semibold disabled:opacity-50 ${
            horario.activo
              ? 'border-red-300 text-red-700'
              : 'border-rutas-verde text-rutas-verde'
          }`}
        >
          {horario.activo
            ? <EyeOff size={17} />
            : <Eye size={17} />}

          {horario.activo ? 'Desactivar' : 'Reactivar'}
        </button>

      </div>

    </article>
  )
}
