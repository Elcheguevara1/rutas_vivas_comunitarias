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

// CONFIGURACION DE MODULOS ADMINISTRATIVOS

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
    disponible: true,
  },
  {
    nombre: 'Prestadores',
    ruta: '/admin/prestadores',
    icono: Store,
    disponible: true,
  },
  {
    nombre: 'Rutas turísticas',
    ruta: '/admin/rutas',
    icono: Map,
    disponible: false,
  },
  {
    nombre: 'Puntos de interés',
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

// COMPONENTE PRINCIPAL

export default function AdminSidebar({
  abierto,
  onCerrar,
  onCerrarSesion,
}) {
  return (
    <>

      {/* FONDO DEL MENU MOVIL */}

      {abierto && (
        <button
          type="button"
          aria-label="Cerrar menú administrativo"
          onClick={onCerrar}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* MENU LATERAL */}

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

        {/* IDENTIDAD DEL PROYECTO */}

        <div className="border-b border-white/10 p-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-white/10 p-3">

              <Mountain
                size={30}
                className="text-[#E7B65D]"
              />

            </div>

            <div className="min-w-0 flex-1">

              <h1 className="text-base font-bold leading-tight">
                Rutas Vivas
                Comunitarias
              </h1>

              <p className="mt-1 text-xs text-[#E7B65D]">
                Panel administrativo
              </p>

            </div>

            <button
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar menú"
              className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
            >
              <X size={22} />
            </button>

          </div>

        </div>

        {/* NAVEGACION ADMINISTRATIVA */}

        <nav className="flex-1 overflow-y-auto p-4">

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-white/40">
            Administración
          </p>

          <div className="space-y-2">

            {modulos.map((modulo) => {

              const Icono = modulo.icono

              if (!modulo.disponible) {
                return (
                  <div
                    key={modulo.ruta}
                    aria-disabled="true"
                    className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-white/35"
                  >

                    <Icono
                      size={21}
                      className="shrink-0"
                    />

                    <span className="flex-1 text-sm font-medium">
                      {modulo.nombre}
                    </span>

                    <span className="rounded-md bg-white/5 px-2 py-1 text-[10px]">
                      Próximamente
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
                  className={({ isActive }) => `
                    flex items-center gap-3
                    rounded-xl px-3 py-3
                    text-sm font-medium
                    transition-colors
                    ${
                      isActive
                        ? 'bg-[#235743] text-white shadow-sm'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }
                  `}
                >

                  {({ isActive }) => (
                    <>

                      <Icono
                        size={21}
                        className={`
                          shrink-0
                          ${
                            isActive
                              ? 'text-[#E7B65D]'
                              : 'text-white/70'
                          }
                        `}
                      />

                      <span className="flex-1">
                        {modulo.nombre}
                      </span>

                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-[#E7B65D]" />
                      )}

                    </>
                  )}

                </NavLink>
              )
            })}

          </div>

        </nav>

        {/* OPCIONES INFERIORES */}

        <div className="space-y-2 border-t border-white/10 p-4">

          <NavLink
            to="/"
            onClick={onCerrar}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >

            <Globe size={21} />

            Ir al portal turístico

          </NavLink>

          <button
            type="button"
            onClick={onCerrarSesion}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10 hover:text-red-200"
          >

            <LogOut size={21} />

            Cerrar sesión

          </button>

        </div>

        {/* PIE DEL MENU */}

        <div className="border-t border-white/10 p-4 text-center text-xs text-white/50">

          Rutas Vivas Comunitarias 2026

        </div>

      </aside>

    </>
  )
}