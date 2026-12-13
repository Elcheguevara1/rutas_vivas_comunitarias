
import {
  Menu,
  ShieldCheck,
  UserCircle,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

export default function AdminHeader({
  titulo,
  onAbrirMenu,
}) {
  const { usuario } = useAuth()

  const fechaActual = new Intl.DateTimeFormat(
    'es-PE',
    {
      dateStyle: 'long',
      timeZone: 'America/Lima',
    }
  ).format(new Date())

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white px-4 py-4 shadow-sm md:px-6">
      <div className="flex items-center justify-between gap-4">

        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Abrir menu administrativo"
            onClick={onAbrirMenu}
            className="rounded-lg p-2 text-[#235743] hover:bg-gray-100 lg:hidden"
          >
            <Menu size={24} />
          </button>

          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-[#235743] md:text-xl">
              {titulo}
            </h2>

            <p className="hidden text-xs text-gray-500 sm:block">
              {fechaActual}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold text-gray-800">
              {usuario?.nombres}{' '}
              {usuario?.apellidos}
            </p>

            <p className="flex items-center justify-end gap-1 text-xs text-[#235743]">
              <ShieldCheck size={14} />
              Administrador
            </p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#235743]/10 text-[#235743]">
            <UserCircle size={28} />
          </div>
        </div>

      </div>
    </header>
  )
}
