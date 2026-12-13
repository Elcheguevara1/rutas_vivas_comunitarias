
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'

import EmprendimientoResumen from '../../components/prestador/EmprendimientoResumen'
import FormularioEmprendimiento from '../../components/prestador/FormularioEmprendimiento'

import useAuth from '../../hooks/useAuth'

import {
  obtenerMiEmprendimiento,
  actualizarMiEmprendimiento,
} from '../../services/emprendimiento.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

export default function MiEmprendimientoPage() {
  const { token } = useAuth()

  const [prestador, setPrestador] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [revision, setRevision] = useState(0)
  const [versionFormulario, setVersionFormulario] =
    useState(0)

  useEffect(() => {
    let vigente = true

    Promise.resolve().then(async () => {
      if (!vigente) return

      setCargando(true)
      setError('')

      try {
        const respuesta =
          await obtenerMiEmprendimiento(token)

        if (vigente) {
          setPrestador(respuesta.prestador)

          setVersionFormulario(
            (valor) => valor + 1
          )
        }

      } catch (err) {
        if (vigente) {
          setPrestador(null)
          setError(obtenerMensajeError(err))
        }
      } finally {
        if (vigente) {
          setCargando(false)
        }
      }
    })

    return () => {
      vigente = false
    }
  }, [token, revision])

  async function guardarCambios(datos) {
    setGuardando(true)
    setMensaje('')

    try {
      const respuesta =
        await actualizarMiEmprendimiento(
          datos,
          token
        )

      setPrestador(respuesta.prestador)

      setMensaje(
        respuesta.mensaje ||
        'Emprendimiento actualizado correctamente.'
      )

      setVersionFormulario(
        (valor) => valor + 1
      )

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })

    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-rutas-crema">

      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8">

        <Link
          to="/prestador"
          className="inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={18} />
          Volver a mi panel
        </Link>

        <header className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h1 className="text-3xl font-bold text-rutas-verde sm:text-4xl">
              Mi emprendimiento
            </h1>

            <p className="mt-2 text-gray-600">
              Administra la informacion de tu
              negocio turistico.
            </p>

          </div>

          <button
            type="button"
            disabled={cargando || guardando}
            onClick={() => {
              if (
                window.confirm(
                  'Actualizar los datos? Los cambios sin guardar se perderan.'
                )
              ) {
                setMensaje('')
                setRevision((valor) => valor + 1)
              }
            }}
            className="flex items-center gap-2 rounded-xl border border-rutas-verde px-4 py-3 font-semibold text-rutas-verde disabled:opacity-50"
          >
            <RefreshCw size={18} />
            Actualizar
          </button>

        </header>

        {mensaje && (
          <div
            role="status"
            className="rounded-xl bg-green-100 p-4 text-green-800"
          >
            {mensaje}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex gap-2 rounded-xl bg-red-100 p-4 text-red-800"
          >
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {cargando ? (

          <div className="rounded-2xl bg-white p-10 text-center">
            Cargando informacion del emprendimiento...
          </div>

        ) : prestador ? (

          <>

            <EmprendimientoResumen
              prestador={prestador}
            />

            <div className="flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">

              <ShieldCheck
                size={24}
                className="shrink-0"
              />

              <p>
                Puedes modificar tus datos comerciales.
                El propietario, el rol y el estado de
                aprobacion son administrados por el sistema.
              </p>

            </div>

            <FormularioEmprendimiento
              key={versionFormulario}
              prestador={prestador}
              onGuardar={guardarCambios}
            />

          </>

        ) : (

          <div className="rounded-2xl bg-white p-10 text-center text-gray-600">
            No se pudo obtener el emprendimiento.
          </div>

        )}

      </main>

      <Footer />

    </div>
  )
}
