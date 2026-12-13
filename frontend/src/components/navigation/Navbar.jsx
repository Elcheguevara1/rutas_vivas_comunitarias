import { useState, useEffect } from 'react'

import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  Mountain,
  Menu,
  X,
  LogIn,
  LogOut,
  UserPlus,
  UserCircle,
  LayoutDashboard,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

const enlaces = [
  { nombre: 'Inicio', seccion: 'inicio' },
  { nombre: 'Rutas', seccion: 'rutas' },
  { nombre: 'Experiencias', seccion: 'experiencias' },
  { nombre: 'Prestadores', seccion: 'prestadores' },
  { nombre: 'Nosotros', seccion: 'nosotros' },
]

const nombresRoles = {
  visitante: 'Visitante',
  prestador: 'Prestador',
  administrador: 'Administrador',
}

export default function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false)

  const {
    usuario,
    autenticado,
    rol,
    cerrarSesion,
  } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (location.pathname !== '/') return

    if (!location.hash) return

    const seccion = location.hash.slice(1)

    let intentos = 0

    const temporizador = window.setInterval(() => {
      intentos += 1

      const elemento = document.getElementById(seccion)

      if (elemento) {
        elemento.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })

        window.clearInterval(temporizador)
      }

      if (intentos >= 30) {
        window.clearInterval(temporizador)
      }
    }, 100)

    return () => {
      window.clearInterval(temporizador)
    }
  }, [location.pathname, location.hash])

  function irASeccion(seccion) {
    setMenuAbierto(false)

    if (location.pathname === '/') {
      const elemento = document.getElementById(seccion)

      if (elemento) {
        elemento.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })

        return
      }

      if (seccion === 'inicio') {
        window.scrollTo({
          top: 0,
          behavior: 'smooth',
        })

        return
      }
    }

    navigate(`/#${seccion}`)
  }

  function manejarCerrarSesion() {
    cerrarSesion()
    setMenuAbierto(false)
    navigate('/', { replace: true })
  }

  return (
    <header className="sticky top-0 z-50 bg-rutas-verde text-white shadow-md">

      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-5 px-5 py-4">

        {/* Identidad visual */}

        <Link
          to="/"
          onClick={() => {
            setMenuAbierto(false)

            window.scrollTo({
              top: 0,
              behavior: 'smooth',
            })
          }}
          className="flex shrink-0 items-center gap-3"
        >

          <Mountain
            size={42}
            strokeWidth={1.8}
            className="text-rutas-dorado"
          />

          <div>

            <p className="text-xl font-bold leading-tight">
              Rutas Vivas
            </p>

            <p className="text-xs tracking-widest text-rutas-dorado">
              COMUNITARIAS
            </p>

          </div>

        </Link>

        {/* Navegacion de escritorio */}

        <nav
          aria-label="Navegacion principal"
          className="hidden items-center gap-5 xl:flex"
        >

          {enlaces.map((enlace) => (

            <button
              key={enlace.seccion}
              type="button"
              onClick={() => irASeccion(enlace.seccion)}
              className="text-sm font-medium transition hover:text-rutas-dorado"
            >
              {enlace.nombre}
            </button>

          ))}

        </nav>

        {/* Autenticacion de escritorio */}

        <div className="hidden items-center gap-3 xl:flex">

          {!autenticado ? (

            <>

              <Link
                to="/login"
                className="flex items-center gap-2 rounded-xl border border-white/60 px-4 py-3 text-sm font-semibold transition hover:bg-white/10"
              >

                <LogIn size={18} />

                Iniciar sesión

              </Link>

              <Link
                to="/registro"
                className="flex items-center gap-2 rounded-xl bg-rutas-dorado px-4 py-3 text-sm font-bold text-rutas-verde transition hover:opacity-90"
              >

                <UserPlus size={18} />

                Registrarse

              </Link>

            </>

          ) : (

            <>

              {/* Usuario autenticado */}

              <div className="flex items-center gap-2">

                <UserCircle
                  size={32}
                  className="text-rutas-dorado"
                />

                <div className="max-w-28">

                  <p className="truncate text-sm font-semibold">
                    {usuario?.nombres}
                  </p>

                  <p className="text-xs text-rutas-dorado">
                    {nombresRoles[rol] || rol}
                  </p>

                </div>

              </div>

              <Link
                to="/mi-panel"
                className="flex items-center gap-2 rounded-xl bg-rutas-dorado px-4 py-3 text-sm font-bold text-rutas-verde"
              >

                <LayoutDashboard size={18} />

                Mi panel

              </Link>

              <button
                type="button"
                onClick={manejarCerrarSesion}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="rounded-xl border border-white/40 p-3 transition hover:bg-red-600"
              >

                <LogOut size={20} />

              </button>

            </>

          )}

        </div>

        {/* Boton del menu movil */}

        <button
          type="button"
          onClick={() => setMenuAbierto((anterior) => !anterior)}
          aria-label={
            menuAbierto
              ? 'Cerrar menu'
              : 'Abrir menu'
          }
          aria-expanded={menuAbierto}
          aria-controls="menu-movil"
          className="rounded-lg p-2 transition hover:bg-white/10 xl:hidden"
        >

          {menuAbierto
            ? <X size={30} />
            : <Menu size={30} />}

        </button>

      </div>

      {/* Menu para celulares y tablets */}

      {menuAbierto && (

        <div
          id="menu-movil"
          className="max-h-[80vh] overflow-y-auto border-t border-white/20 px-5 pb-6 xl:hidden"
        >

          <nav
            aria-label="Navegacion movil"
            className="space-y-1 py-4"
          >

            {enlaces.map((enlace) => (

              <button
                key={enlace.seccion}
                type="button"
                onClick={() => irASeccion(enlace.seccion)}
                className="block w-full rounded-lg px-4 py-3 text-left font-medium transition hover:bg-white/10 hover:text-rutas-dorado"
              >

                {enlace.nombre}

              </button>

            ))}

          </nav>

          <div className="space-y-3 border-t border-white/20 pt-5">

            {!autenticado ? (

              <>

                <Link
                  to="/login"
                  onClick={() => setMenuAbierto(false)}
                  className="flex items-center justify-center gap-3 rounded-xl border border-white/60 px-5 py-3 font-semibold"
                >

                  <LogIn size={20} />

                  Iniciar sesión

                </Link>

                <Link
                  to="/registro"
                  onClick={() => setMenuAbierto(false)}
                  className="flex items-center justify-center gap-3 rounded-xl bg-rutas-dorado px-5 py-3 font-bold text-rutas-verde"
                >

                  <UserPlus size={20} />

                  Registrarse

                </Link>

              </>

            ) : (

              <>

                <div className="flex items-center gap-4 rounded-xl bg-white/10 p-4">

                  <UserCircle
                    size={45}
                    className="shrink-0 text-rutas-dorado"
                  />

                  <div className="min-w-0">

                    <p className="truncate font-bold">
                      {usuario?.nombres} {usuario?.apellidos}
                    </p>

                    <p className="text-sm text-rutas-dorado">
                      {nombresRoles[rol] || rol}
                    </p>

                    <p className="break-all text-xs text-gray-200">
                      {usuario?.correo}
                    </p>

                  </div>

                </div>

                <Link
                  to="/mi-panel"
                  onClick={() => setMenuAbierto(false)}
                  className="flex items-center justify-center gap-3 rounded-xl bg-rutas-dorado px-5 py-3 font-bold text-rutas-verde"
                >

                  <LayoutDashboard size={20} />

                  Mi panel

                </Link>

                <button
                  type="button"
                  onClick={manejarCerrarSesion}
                  className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/40 px-5 py-3 font-semibold transition hover:bg-red-600"
                >

                  <LogOut size={20} />

                  Cerrar sesión

                </button>

              </>

            )}

          </div>

        </div>

      )}

    </header>
  )
}
