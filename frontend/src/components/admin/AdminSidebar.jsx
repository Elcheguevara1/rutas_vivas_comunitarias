
import { NavLink } from 'react-router-dom'

import {
  Mountain,
  LayoutDashboard,
  Users,
  Store,
  Map,
  MapPin,
  Compass,
  Ticket,
  FileText,
  LogOut,
  X,
  Globe,
} from 'lucide-react'

const modulos = [
  {
    nombre: 'Dashboard',
    ruta: '/admin',
    icono: LayoutDashboard,
    disponible: true,
  },
  {
    nombre: 'Usuarios',
    ruta: '/admin/usuarios',
    icono: Users,
    disponible: false,
  },
  {
    nombre: 'Prestadores',
    ruta: '/admin/prestadores',
    icono: Store,
    disponible: true,
  },
  {
    nombre: 'Rutas turisticas',
    ruta: '/admin/rutas',
    icono: Map,
    disponible: false,
  },
  {
    nombre: 'Puntos de interes',
    ruta: '/admin/puntos-interes',
    icono: MapPin,
    disponible: false,
  },
  {
    nombre: 'Experiencias',
    ruta: '/admin/experiencias',
    icono: Compass,
    disponible: false,
  },
  {
    nombre: 'Reservas',
    ruta: '/admin/reservas',
    icono: Ticket,
    disponible: false,
  },
  {
    nombre: 'Reportes',
    ruta: '/admin/reportes',
    icono: FileText,
    disponible: false,
  },
]

export default function AdminSidebar({
  abierto,
  onCerrar,
  onCerrarSesion,
}) {
  return (
    <>
      {abierto && (
        <button
          type="button"
          aria-label="Cerrar menu administrativo"
          onClick={onCerrar}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-72 flex-col
          bg-[#193E30] text-white
          transition-transform duration-300
          lg:sticky lg:top-0 lg:h-screen
          lg:shrink-0 lg:translate-x-0
          ${
            abierto
              ? 'translate-x-0'
              : '-translate-x-full'
          }
        `}
      >
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center gap-3">
            <Mountain
              size={38}
              className="shrink-0 text-[#E7B65D]"
            />

            <div className="flex-1">
              <h1 className="font-bold leading-tight">
                Rutas Vivas
                Comunitarias
              </h1>

              <p className="mt-1 text-xs text-[#E7B65D]">
                Panel administrativo
              </p>
            </div>

            <button
              type="button"
              aria-label="Cerrar menu"
              onClick={onCerrar}
              className="lg:hidden"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        <nav
          aria-label="Navegacion administrativa"
          className="flex-1 space-y-2 overflow-y-auto p-4"
        >
          <p className="mb-4 px-3 text-xs font-bold tracking-wider text-[#E7B65D]">
            MENU PRINCIPAL
          </p>

          {modulos.map((modulo) => {
            const Icono = modulo.icono

            if (!modulo.disponible) {
              return (
                <div
                  key={modulo.ruta}
                  aria-disabled="true"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-white/40"
                >
                  <Icono size={20} />

                  <span className="flex-1 text-sm">
                    {modulo.nombre}
                  </span>

                  <span className="text-[10px]">
                    Proximamente
                  </span>
                </div>
              )
            }

            return (
              <NavLink
                key={modulo.ruta}
                to={modulo.ruta}
                end={modulo.ruta === '/admin'}
                onClick={onCerrar}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#35654F] font-semibold text-[#E7B65D]'
                      : 'text-white/80 hover:bg-white/10'
                  }`
                }
              >
                <Icono size={20} />
                {modulo.nombre}
              </NavLink>
            )
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4">
          <NavLink
            to="/"
            onClick={onCerrar}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-white/10"
          >
            <Globe size={20} />
            Ver portal turistico
          </NavLink>

          <button
            type="button"
            onClick={onCerrarSesion}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 hover:bg-red-500/10"
          >
            <LogOut size={20} />
            Cerrar sesion
          </button>
        </div>

        <div className="border-t border-white/10 p-4 text-center text-xs text-white/50">
          Rutas Vivas Comunitarias 2026
        </div>
      </aside>
    </>
  )
}
