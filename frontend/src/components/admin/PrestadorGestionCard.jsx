import {
  Store,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
  XCircle,
  Ban,
  RotateCcw,
  CalendarDays,
} from 'lucide-react'

const estilosEstado = {
  pendiente: 'bg-amber-100 text-amber-800',
  aprobado: 'bg-green-100 text-green-800',
  rechazado: 'bg-red-100 text-red-800',
  suspendido: 'bg-gray-200 text-gray-700',
}

export default function PrestadorGestionCard({
  prestador,
  onCambiarEstado,
  procesando,
}) {
  const estado = prestador.estado

  const fechaRegistro = prestador.fecha_registro
    ? new Date(prestador.fecha_registro).toLocaleDateString(
        'es-PE',
        { timeZone: 'America/Lima' }
      )
    : 'Sin fecha'

  const tieneUbicacion =
    prestador.latitud != null &&
    prestador.longitud != null

  return (
    <article className="flex flex-col rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

      <div className="flex items-start gap-3">

        <div className="rounded-xl bg-rutas-crema p-3 text-rutas-terracota">
          <Store size={26} />
        </div>

        <div className="min-w-0 flex-1">

          <p className="text-xs text-gray-500">
            Prestador N. {prestador.id_prestador}
          </p>

          <h2 className="mt-1 text-lg font-bold text-rutas-verde">
            {prestador.nombre_comercial}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {prestador.categoria}
          </p>

        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${estilosEstado[estado] || 'bg-gray-100'}`}>
          {estado}
        </span>

      </div>

      <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
        {prestador.descripcion || 'Sin descripcion registrada.'}
      </p>

      <div className="my-5 space-y-3 border-y border-gray-100 py-5 text-sm text-gray-600">

        <div className="flex items-center gap-3">
          <UserRound size={18} className="shrink-0" />
          <span>
            {prestador.nombres} {prestador.apellidos}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Mail size={18} className="shrink-0" />
          <span className="break-all">
            {prestador.correo}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Phone size={18} className="shrink-0" />
          <span>
            {prestador.telefono_contacto || 'Sin telefono'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <MapPin size={18} className="shrink-0" />
          <span>
            {prestador.direccion || 'Sin direccion'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <CalendarDays size={18} className="shrink-0" />
          <span>Registro: {fechaRegistro}</span>
        </div>

        {tieneUbicacion && (
          <div className="rounded-lg bg-rutas-crema p-3 text-xs">
            Latitud: {Number(prestador.latitud).toFixed(6)}
            <br />
            Longitud: {Number(prestador.longitud).toFixed(6)}
          </div>
        )}

      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">

        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-xs text-gray-500">
            Rol del usuario
          </p>
          <p className="font-semibold capitalize text-rutas-verde">
            {prestador.rol}
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-xs text-gray-500">
            Cuenta de usuario
          </p>
          <p className="font-semibold">
            {prestador.activo ? 'Activa' : 'Inactiva'}
          </p>
        </div>

      </div>

      <div className="mt-auto grid gap-3 sm:grid-cols-2">

        {estado === 'pendiente' && (
          <>
            <button
              type="button"
              disabled={procesando || !prestador.activo}
              onClick={() => onCambiarEstado(prestador, 'aprobado')}
              className="flex items-center justify-center gap-2 rounded-xl bg-rutas-verde px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              <CheckCircle size={18} />
              Aprobar
            </button>

            <button
              type="button"
              disabled={procesando}
              onClick={() => onCambiarEstado(prestador, 'rechazado')}
              className="flex items-center justify-center gap-2 rounded-xl border border-red-300 px-4 py-3 text-sm font-bold text-red-700 disabled:opacity-50"
            >
              <XCircle size={18} />
              Rechazar
            </button>
          </>
        )}

        {estado === 'aprobado' && (
          <button
            type="button"
            disabled={procesando}
            onClick={() => onCambiarEstado(prestador, 'suspendido')}
            className="flex items-center justify-center gap-2 rounded-xl border border-red-300 px-4 py-3 text-sm font-bold text-red-700 disabled:opacity-50 sm:col-span-2"
          >
            <Ban size={18} />
            Suspender prestador
          </button>
        )}

        {estado === 'suspendido' && (
          <button
            type="button"
            disabled={procesando || !prestador.activo}
            onClick={() => onCambiarEstado(prestador, 'aprobado')}
            className="flex items-center justify-center gap-2 rounded-xl bg-rutas-verde px-4 py-3 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2"
          >
            <RotateCcw size={18} />
            Reactivar prestador
          </button>
        )}

        {estado === 'rechazado' && (
          <button
            type="button"
            disabled={procesando}
            onClick={() => onCambiarEstado(prestador, 'pendiente')}
            className="flex items-center justify-center gap-2 rounded-xl border border-rutas-verde px-4 py-3 text-sm font-bold text-rutas-verde disabled:opacity-50 sm:col-span-2"
          >
            <RotateCcw size={18} />
            Volver a evaluar
          </button>
        )}

      </div>

      {!prestador.activo && estado !== 'aprobado' && (
        <p className="mt-3 text-xs text-amber-700">
          La cuenta debe estar activa para habilitar al prestador.
        </p>
      )}

    </article>
  )
}
