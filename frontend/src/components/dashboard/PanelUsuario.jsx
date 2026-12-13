import { Link } from 'react-router-dom'

import {
  Mountain,
  UserCircle,
  LogOut,
  ArrowLeft,
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

export default function PanelUsuario({
  titulo,
  descripcion,
  modulos,
}) {
  const { usuario, cerrarSesion } = useAuth()

  return (
    <div className="min-h-screen bg-rutas-crema">

      <header className="bg-rutas-verde px-6 py-5 text-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">

          <Link
            to="/"
            className="flex items-center gap-3 font-bold"
          >
            <Mountain
              size={35}
              className="text-rutas-dorado"
            />
            Rutas Vivas Comunitarias
          </Link>

          <button
            type="button"
            onClick={cerrarSesion}
            className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3"
          >
            <LogOut size={19} />
            Cerrar sesion
          </button>

        </div>

      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">

        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={18} />
          Volver al inicio
        </Link>

        <section className="rounded-2xl bg-white p-8 shadow-sm">

          <UserCircle
            size={55}
            className="mb-4 text-rutas-verde"
          />

          <h1 className="text-3xl font-bold text-rutas-verde">
            {titulo}
          </h1>

          <p className="mt-3 text-xl font-semibold">
            Bienvenido, {usuario?.nombres}
          </p>

          <p className="mt-2 text-gray-600">
            {descripcion}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">

            <div className="rounded-xl bg-rutas-crema p-4">

              <p className="text-sm text-gray-500">
                Correo electronico
              </p>

              <p className="break-all font-semibold">
                {usuario?.correo}
              </p>

            </div>

            <div className="rounded-xl bg-rutas-crema p-4">

              <p className="text-sm text-gray-500">
                Rol de usuario
              </p>

              <p className="font-semibold capitalize text-rutas-verde">
                {usuario?.rol}
              </p>

            </div>

          </div>

        </section>

        <h2 className="mb-5 mt-10 text-2xl font-bold text-rutas-verde">
          Modulos de gestion
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {modulos.map((modulo) => (

            <article
              key={modulo.titulo}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >

              <h3 className="text-xl font-bold text-rutas-verde">
                {modulo.titulo}
              </h3>

              <p className="mt-3 text-gray-600">
                {modulo.descripcion}
              </p>

              {modulo.ruta ? (

                <Link
                  to={modulo.ruta}
                  className="mt-5 inline-block rounded-lg bg-rutas-verde px-4 py-2 text-sm font-semibold text-white"
                >
                  Explorar
                </Link>

              ) : (

                <span className="mt-5 inline-block rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-800">
                  Proximamente
                </span>

              )}

            </article>

          ))}

        </div>

      </main>

    </div>
  )
}
