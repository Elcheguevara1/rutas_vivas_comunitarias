import {
  UserCircle,
  X,
  Ticket,
  Compass,
  Store,
} from 'lucide-react'

import {
  formatearFecha,
} from '../../utils/formatos'

export default function UsuarioDetalle({
  usuario,
  onCerrar,
}) {
  if (!usuario) return null

  const campos = [
    ['Identificador', usuario.id_usuario],
    ['Nombres', usuario.nombres],
    ['Apellidos', usuario.apellidos],
    ['Correo electronico', usuario.correo],
    ['Telefono', usuario.telefono || 'No registrado'],
    ['Rol', usuario.rol],
    ['Estado', usuario.activo ? 'Activo' : 'Inactivo'],
    [
      'Fecha de registro',
      formatearFecha(usuario.fecha_registro),
    ],
  ]

  return (
    <section
      aria-label="Detalle del usuario"
      className="rounded-2xl border border-[#235743]/20 bg-white p-6 shadow-sm"
    >

      <div className="mb-6 flex items-center justify-between gap-3">

        <div className="flex items-center gap-3">
          <UserCircle
            size={36}
            className="text-[#235743]"
          />

          <div>
            <h2 className="text-xl font-bold text-[#235743]">
              Detalle del usuario
            </h2>

            <p className="text-sm text-gray-500">
              Informacion de la cuenta
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar detalle"
          className="rounded-lg bg-gray-100 p-2 hover:bg-gray-200"
        >
          <X size={22} />
        </button>

      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {campos.map(([nombre, valor]) => (
          <div
            key={nombre}
            className="min-w-0 rounded-xl bg-gray-50 p-4"
          >
            <dt className="text-xs text-gray-500">
              {nombre}
            </dt>

            <dd className="mt-1 break-words font-semibold text-gray-800">
              {valor}
            </dd>
          </div>
        ))}

      </dl>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">

        <div className="rounded-xl bg-green-50 p-4">
          <Ticket className="mb-2 text-[#235743]" />

          <p className="text-sm text-gray-600">
            Reservas registradas
          </p>

          <p className="mt-1 text-3xl font-bold text-[#235743]">
            {usuario.total_reservas ?? 0}
          </p>
        </div>

        <div className="rounded-xl bg-amber-50 p-4">
          <Compass className="mb-2 text-[#B87545]" />

          <p className="text-sm text-gray-600">
            Experiencias registradas
          </p>

          <p className="mt-1 text-3xl font-bold text-[#B87545]">
            {usuario.total_experiencias ?? 0}
          </p>
        </div>

      </div>

      {usuario.id_prestador && (
        <div className="mt-5 rounded-xl border border-gray-100 p-4">

          <div className="flex items-center gap-2 font-bold text-[#235743]">
            <Store size={20} />
            Emprendimiento asociado
          </div>

          <p className="mt-3 font-medium">
            {usuario.nombre_comercial}
          </p>

          <p className="mt-1 text-sm capitalize text-gray-500">
            Estado: {usuario.estado_prestador}
          </p>

        </div>
      )}

    </section>
  )
}