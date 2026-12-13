import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  Ticket,
} from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import ReservaCard from '../../components/turismo/ReservaCard'

import useAuth from '../../hooks/useAuth'

import {
  obtenerMisReservas,
  cancelarReserva,
} from '../../services/reservas.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

const estados = [
  'Todas',
  'pendiente',
  'confirmada',
  'rechazada',
  'cancelada',
  'completada',
]

export default function MisReservasPage() {
  const { token } = useAuth()

  const [reservas, setReservas] = useState([])
  const [estado, setEstado] = useState('Todas')
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [revision, setRevision] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState('')
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    let activo = true

    Promise.resolve().then(async () => {
      if (!activo) return

      setCargando(true)
      setError('')

      try {
        const filtros = {
          pagina,
          limite: 12,
        }

        if (estado !== 'Todas') {
          filtros.estado = estado
        }

        const datos = await obtenerMisReservas(token, filtros)

        if (!activo) return

        setReservas(datos.reservas || [])
        setTotalPaginas(datos.total_paginas || 1)

      } catch (error) {
        if (activo) {
          setError(obtenerMensajeError(error))
        }
      } finally {
        if (activo) setCargando(false)
      }
    })

    return () => {
      activo = false
    }
  }, [token, estado, pagina, revision])

  async function manejarCancelacion(id) {
    if (procesando) return

    const confirmado = window.confirm(
      'Estas seguro de cancelar esta reserva?'
    )

    if (!confirmado) return

    setProcesando(id)
    setError('')
    setMensaje('')

    try {
      await cancelarReserva(id, token)

      setMensaje('Reserva cancelada correctamente.')
      setPagina(1)
      setRevision((anterior) => anterior + 1)

    } catch (error) {
      setError(obtenerMensajeError(error))
    } finally {
      setProcesando('')
    }
  }

  return (
    <div className="min-h-screen bg-rutas-crema">

      <Navbar />

      <main className="mx-auto min-h-[70vh] max-w-7xl px-5 py-10">

        <Link
          to="/turista"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={20} />
          Volver a mi panel
        </Link>

        <section className="rounded-2xl bg-rutas-verde p-8 text-white">

          <Ticket size={45} className="mb-4 text-rutas-dorado" />

          <h1 className="text-4xl font-bold">
            Mis reservas
          </h1>

          <p className="mt-3 text-gray-200">
            Consulta el estado de tus experiencias turisticas.
          </p>

        </section>

        <div className="my-8 flex flex-wrap gap-3">

          {estados.map((item) => (
            <button
              key={item}
              type="button"
              disabled={Boolean(procesando)}
              aria-pressed={estado === item}
              onClick={() => {
                setEstado(item)
                setPagina(1)
              }}
              className={`rounded-full px-5 py-2 text-sm font-semibold capitalize ${
                estado === item
                  ? 'bg-rutas-verde text-white'
                  : 'bg-white text-rutas-verde'
              }`}
            >
              {item}
            </button>
          ))}

        </div>

        {mensaje && (
          <p role="status" className="mb-5 rounded-xl bg-green-100 p-4 text-green-800">
            {mensaje}
          </p>
        )}

        {error && (
          <p role="alert" className="mb-5 rounded-xl bg-red-100 p-4 text-red-800">
            {error}
          </p>
        )}

        {cargando ? (

          <p className="py-10 text-center">
            Cargando reservas...
          </p>

        ) : reservas.length === 0 ? (

          <div className="rounded-2xl bg-white p-10 text-center">

            <Ticket size={50} className="mx-auto text-gray-400" />

            <h2 className="mt-5 text-xl font-bold text-rutas-verde">
              No hay reservas para mostrar
            </h2>

            <Link
              to="/experiencias"
              className="mt-6 inline-block rounded-xl bg-rutas-verde px-6 py-3 font-bold text-white"
            >
              Explorar experiencias
            </Link>

          </div>

        ) : (

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {reservas.map((reserva) => (
              <ReservaCard
                key={reserva.id_reserva}
                reserva={reserva}
                onCancelar={manejarCancelacion}
                procesando={Boolean(procesando)}
              />
            ))}

          </div>

        )}

        {totalPaginas > 1 && (
          <div className="mt-8 flex items-center justify-center gap-5">

            <button
              type="button"
              disabled={pagina <= 1 || Boolean(procesando)}
              onClick={() => setPagina(pagina - 1)}
              className="rounded-lg bg-rutas-verde px-5 py-3 text-white disabled:opacity-40"
            >
              Anterior
            </button>

            <span>{pagina} de {totalPaginas}</span>

            <button
              type="button"
              disabled={pagina >= totalPaginas || Boolean(procesando)}
              onClick={() => setPagina(pagina + 1)}
              className="rounded-lg bg-rutas-verde px-5 py-3 text-white disabled:opacity-40"
            >
              Siguiente
            </button>

          </div>
        )}

      </main>

      <Footer />

    </div>
  )
}
