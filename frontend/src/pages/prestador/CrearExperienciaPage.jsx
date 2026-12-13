import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import FormularioExperiencia from '../../components/prestador/FormularioExperiencia'

import useAuth from '../../hooks/useAuth'

import { crearExperiencia } from '../../services/prestador.service'

export default function CrearExperienciaPage() {
  const { token } = useAuth()
  const navegar = useNavigate()

  async function guardar(datos) {
    await crearExperiencia(datos, token)

    navegar('/prestador/experiencias', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-rutas-crema">

      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">

        <Link
          to="/prestador/experiencias"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={18} />
          Volver a mis experiencias
        </Link>

        <h1 className="text-3xl font-bold text-rutas-verde">
          Nueva experiencia turistica
        </h1>

        <p className="mb-8 mt-3 text-gray-600">
          Registra un nuevo servicio para compartirlo con los visitantes.
        </p>

        <FormularioExperiencia onGuardar={guardar} />

      </main>

      <Footer />

    </div>
  )
}
