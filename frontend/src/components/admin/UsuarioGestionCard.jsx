import {
  User,
  Mail,
  Phone,
  Eye,
  UserCheck,
  UserX,
  ShieldCheck,
  Store,
  CalendarDays,
  LoaderCircle,
} from 'lucide-react'

import {
  formatearFecha,
} from '../../utils/formatos'

const estilosRoles = {
  visitante: 'bg-blue-100 text-blue-800',
  prestador: 'bg-amber-100 text-amber-800',
  administrador: 'bg-purple-100 text-purple-800',
}

export default function UsuarioGestionCard({
  usuario,
  onVerDetalle,
  onCambiarEstado,
  procesando = false,
}) {
  const protegido =
    usuario.rol === 'administrador'

  return (
    <article className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="flex items-start gap-3">

        <div className="rounded-full bg-[#235743]/10 p-3">
          <User
            size={26}
            className="text-[#235743]"
          />
        </div>

        <div className="min-w-0 flex-1">

          <p className="text-xs text-gray-400">
            Usuario #{usuario.id_usuario}
          </p>

          <h3 className="mt-1 break-words font-bold text-gray-800">
            {usuario.nombres} {usuario.apellidos}
          </h3>

          <div className="mt-2 flex flex-wrap gap-2">

            <span className={`
              rounded-full px-3 py-1
              text-xs font-semibold capitalize
              ${estilosRoles[usuario.rol] || ''}
            `}>
              {usuario.rol}
            </span>

            <span className={`
              rounded-full px-3 py-1
              text-xs font-semibold
              ${
                usuario.activo
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-700'
              }
            `}>
              {usuario.activo ? 'Activo' : 'Inactivo'}
            </span>

          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3 text-sm text-gray-600">

        <div className="flex items-start gap-2">
          <Mail size={17} className="shrink-0" />

          <span className="break-all">
            {usuario.correo}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Phone size={17} />

          {usuario.telefono || 'Sin telefono'}
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays size={17} />

          Registro:
          {' '}
          {formatearFecha(usuario.fecha_registro)}
        </div>

        {usuario.nombre_comercial && (
          <div className="rounded-xl bg-[#F7F4EB] p-3">

            <div className="flex items-center gap-2 font-medium text-[#235743]">
              <Store size={18} />
              Emprendimiento
            </div>

            <p className="mt-2 break-words">
              {usuario.nombre_comercial}
            </p>

            <p className="mt-1 text-xs capitalize">
              Estado: {usuario.estado_prestador}
            </p>

          </div>
        )}

      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">

        <button
          type="button"
          onClick={() => onVerDetalle(usuario.id_usuario)}
          disabled={procesando}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#235743] px-3 py-2.5 text-sm font-semibold text-[#235743] hover:bg-green-50 disabled:opacity-50"
        >
          <Eye size={18} />
          Ver detalle
        </button>

        {!protegido && (
          <button
            type="button"
            disabled={procesando}
            onClick={() => onCambiarEstado(usuario)}
            className={`
              flex flex-1 items-center justify-center
              gap-2 rounded-xl px-3 py-2.5
              text-sm font-semibold text-white
              disabled:opacity-50
              ${
                usuario.activo
                  ? 'bg-red-700 hover:bg-red-800'
                  : 'bg-[#235743] hover:bg-[#193E30]'
              }
            `}
          >
            {procesando ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : usuario.activo ? (
              <UserX size={18} />
            ) : (
              <UserCheck size={18} />
            )}

            {usuario.activo ? 'Desactivar' : 'Activar'}
          </button>
        )}

      </div>

      {protegido && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-purple-50 p-3 text-xs font-medium text-purple-800">
          <ShieldCheck size={18} />

          Cuenta administrativa protegida
        </div>
      )}

    </article>
  )
}