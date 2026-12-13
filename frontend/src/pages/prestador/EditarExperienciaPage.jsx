import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import FormularioExperiencia from '../../components/prestador/FormularioExperiencia'

import useAuth from '../../hooks/useAuth'

import {
  obtenerMiExperiencia,
  actualizarExperiencia,
} from '../../services/prestador.service'

import { obtenerMensajeError } from '../../services/auth.service'

function ContenidoEdicion({ id }) {
  const { token } = useAuth()
  const navegar = useNavigate()

  const [experiencia, setExperiencia] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    async function cargar() {
      try {
        const respuesta = await obtenerMiExperiencia(id, token)

        if (activo) setExperiencia(respuesta)
      } catch (err) {
        if (activo) {
          setError(
            err.response
              ? obtenerMensajeError(err)
              : err.message || 'No se pudo cargar la experiencia.'
          )
        }
      } finally {
        if (activo) setCargando(false)
      }
    }

    cargar()

    return () => {
      activo = false
    }
  }, [id, token])

  async function guardar(datos) {
    await actualizarExperiencia(id, datos, token)

    navegar('/prestador/experiencias', { replace: true })
  }

  if (cargando) {
    return <p className="py-10">Cargando experiencia...</p>
  }

  if (error || !experiencia) {
    return (
      <div role="alert" className="rounded-xl bg-red-50 p-5 text-red-700">
        {error || 'Experiencia no encontrada.'}
      </div>
    )
  }

  return (
    <FormularioExperiencia
      experiencia={experiencia}
      onGuardar={guardar}
    />
  )
}

export default function EditarExperienciaPage() {
  const { id } = useParams()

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
          Editar experiencia
        </h1>

        <p className="mb-8 mt-3 text-gray-600">
          Actualiza la informacion de tu servicio turistico.
        </p>

        <ContenidoEdicion key={id} id={id} />

      </main>

      <Footer />

    </div>
  )
}
