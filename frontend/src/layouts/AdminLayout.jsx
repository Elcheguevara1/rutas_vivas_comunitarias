
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import useAuth from '../hooks/useAuth'

import AdminSidebar from '../components/admin/AdminSidebar'
import AdminHeader from '../components/admin/AdminHeader'

export default function AdminLayout({
  titulo = 'Panel administrativo',
  children,
}) {
  const [menuAbierto, setMenuAbierto] =
    useState(false)

  const { cerrarSesion } = useAuth()

  const navigate = useNavigate()

  function manejarCerrarSesion() {
    cerrarSesion()

    setMenuAbierto(false)

    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#F7F4EB] lg:flex">

      <AdminSidebar
        abierto={menuAbierto}
        onCerrar={() => setMenuAbierto(false)}
        onCerrarSesion={manejarCerrarSesion}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        <AdminHeader
          titulo={titulo}
          onAbrirMenu={() => setMenuAbierto(true)}
        />

        <main className="flex-1 p-4 md:p-6 xl:p-8">
          {children}
        </main>

        <footer className="border-t border-gray-200 bg-white px-4 py-4 text-center text-xs text-gray-500">
          Rutas Vivas Comunitarias 2026
          {' | '}
          Sistema de administracion turistica
        </footer>

      </div>
    </div>
  )
}
