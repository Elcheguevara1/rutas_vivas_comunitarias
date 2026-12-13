
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  Ticket,
  Clock,
  CheckCircle,
  CalendarCheck,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'

import ReservaRecibidaCard from '../../components/prestador/ReservaRecibidaCard'
import ReservaDetalle from '../../components/prestador/ReservaDetalle'

import useAuth from '../../hooks/useAuth'

import {
  obtenerReservasPrestador,
  obtenerDetalleReservaPrestador,
  actualizarEstadoReserva,
} from '../../services/reservas-prestador.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

const filtros = [
  ['todas', 'Todas'],
  ['pendiente', 'Pendientes'],
  ['confirmada', 'Confirmadas'],
  ['rechazada', 'Rechazadas'],
  ['cancelada', 'Canceladas'],
  ['completada', 'Completadas'],
]

function Indicador({ titulo, valor, icono }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">

      <div className="mb-3 text-rutas-terracota">
        {icono}
      </div>

      <p className="text-sm text-gray-500">
        {titulo}
      </p>

      <p className="mt-1 text-3xl font-bold text-rutas-verde">
        {valor ?? '-'}
      </p>

    </div>
  )
}

export default function ReservasRecibidasPage() {
  const { token } = useAuth()

  const [reservas, setReservas] = useState([])
  const [estado, setEstado] = useState('todas')
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [totalFiltrado, setTotalFiltrado] = useState(0)

  const [indicadores, setIndicadores] = useState(null)
  const [errorIndicadores, setErrorIndicadores] = useState('')

  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [revision, setRevision] = useState(0)

  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [detalle, setDetalle] = useState(null)

  // CONSULTAR RESERVAS CON PAGINACION

  useEffect(() => {
    let vigente = true

    Promise.resolve().then(async () => {
      if (!vigente) return

      setCargando(true)
      setError('')

      try {
        const parametros = {
          pagina,
          limite: 12,
        }

        if (estado !== 'todas') {
          parametros.estado = estado
        }

        const respuesta =
          await obtenerReservasPrestador(
            token,
            parametros
          )

        if (vigente) {
          setReservas(respuesta.reservas || [])
          setTotalFiltrado(Number(respuesta.total || 0))

          setTotalPaginas(
            Math.max(
              1,
              Number(respuesta.total_paginas || 1)
            )
          )
        }

      } catch (err) {
        if (vigente) {
          setReservas([])
          setTotalFiltrado(0)
          setTotalPaginas(1)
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
  }, [token, estado, pagina, revision])

  // CONSULTAR INDICADORES GENERALES

  useEffect(() => {
    let vigente = true

    Promise.resolve().then(async () => {
      if (!vigente) return

      setErrorIndicadores('')
      setIndicadores(null)

      try {
        const [
          todas,
          pendientes,
          confirmadas,
          completadas,
        ] = await Promise.all([

          obtenerReservasPrestador(token, {
            pagina: 1,
            limite: 1,
          }),

          obtenerReservasPrestador(token, {
            estado: 'pendiente',
            pagina: 1,
            limite: 1,
          }),

          obtenerReservasPrestador(token, {
            estado: 'confirmada',
            pagina: 1,
            limite: 1,
          }),

          obtenerReservasPrestador(token, {
            estado: 'completada',
            pagina: 1,
            limite: 1,
          }),

        ])

        if (vigente) {
          setIndicadores({
            total: Number(todas.total || 0),
            pendientes: Number(pendientes.total || 0),
            confirmadas: Number(confirmadas.total || 0),
            completadas: Number(completadas.total || 0),
          })
        }

      } catch (err) {
        if (vigente) {
          setErrorIndicadores(
            obtenerMensajeError(err)
          )
        }
      }
    })

    return () => {
      vigente = false
    }
  }, [token, revision])

  // CONSULTAR DETALLE DE UNA RESERVA

  async function verDetalle(id) {
    if (procesando) return

    setProcesando(true)
    setError('')
    setDetalle(null)

    try {
      const respuesta =
        await obtenerDetalleReservaPrestador(
          id,
          token
        )

      setDetalle(
        respuesta.reserva || respuesta
      )

    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setProcesando(false)
    }
  }

  // ACTUALIZAR ESTADO DE UNA RESERVA

  async function cambiarEstado(reserva, nuevoEstado) {
    if (procesando) return

    const mensajes = {
      confirmada:
        'Deseas confirmar esta reserva?',
      rechazada:
        'Deseas rechazar esta reserva? Los cupos seran liberados.',
      completada:
        'Confirmas que la experiencia ha finalizado?',
    }

    if (!window.confirm(mensajes[nuevoEstado])) {
      return
    }

    setProcesando(true)
    setError('')
    setMensaje('')

    try {
      const respuesta =
        await actualizarEstadoReserva(
          reserva.id_reserva,
          nuevoEstado,
          token
        )

      setMensaje(
        respuesta.mensaje ||
        'Estado actualizado correctamente.'
      )

      setDetalle(null)
      setPagina(1)
      setRevision((valor) => valor + 1)

    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      setProcesando(false)
    }
  }

  function cambiarFiltro(nuevoEstado) {
    setEstado(nuevoEstado)
    setPagina(1)
    setDetalle(null)
    setMensaje('')
  }

  return (
    <div className="flex min-h-screen flex-col bg-rutas-crema">

      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8">

        <Link
          to="/prestador"
          className="inline-flex items-center gap-2 font-semibold text-rutas-verde"
        >
          <ArrowLeft size={18} />
          Volver a mi panel
        </Link>

        <header>

          <h1 className="text-3xl font-bold text-rutas-verde sm:text-4xl">
            Gestion de reservas recibidas
          </h1>

          <p className="mt-2 text-gray-600">
            Administra las solicitudes realizadas por los
            visitantes de tus experiencias turisticas.
          </p>

        </header>

        {/* INDICADORES */}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <Indicador
            titulo="Total de reservas"
            valor={indicadores?.total}
            icono={<Ticket size={25} />}
          />

          <Indicador
            titulo="Pendientes"
            valor={indicadores?.pendientes}
            icono={<Clock size={25} />}
          />

          <Indicador
            titulo="Confirmadas"
            valor={indicadores?.confirmadas}
            icono={<CheckCircle size={25} />}
          />

          <Indicador
            titulo="Completadas"
            valor={indicadores?.completadas}
            icono={<CalendarCheck size={25} />}
          />

        </div>

        {errorIndicadores && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            No se pudieron cargar los indicadores:
            {' '}{errorIndicadores}
          </p>
        )}

        {/* MENSAJES */}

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

        {/* FILTROS */}

        <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-xl font-bold text-rutas-verde">
              Solicitudes de reserva
            </h2>

            <button
              type="button"
              disabled={procesando || cargando}
              onClick={() => {
                setDetalle(null)
                setRevision((valor) => valor + 1)
              }}
              className="flex items-center gap-2 rounded-xl border border-rutas-verde px-4 py-2 font-semibold text-rutas-verde disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Actualizar
            </button>

          </div>

          <div className="flex flex-wrap gap-2">

            {filtros.map(([valor, titulo]) => (
              <button
                key={valor}
                type="button"
                disabled={procesando}
                onClick={() => cambiarFiltro(valor)}
                className={`rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
                  estado === valor
                    ? 'bg-rutas-verde text-white'
                    : 'border bg-white text-gray-600'
                }`}
              >
                {titulo}
              </button>
            ))}

          </div>

          <p className="text-sm text-gray-500">
            {totalFiltrado} reserva(s) encontrada(s).
          </p>

        </div>

        {/* DETALLE */}

        {detalle && (
          <ReservaDetalle
            reserva={detalle}
            onCerrar={() => setDetalle(null)}
          />
        )}

        {/* LISTADO */}

        {cargando ? (

          <div className="rounded-2xl bg-white p-10 text-center">
            Cargando reservas recibidas...
          </div>

        ) : reservas.length === 0 ? (

          <div className="rounded-2xl bg-white p-10 text-center">

            <Ticket
              size={48}
              className="mx-auto mb-4 text-rutas-terracota"
            />

            <h2 className="text-xl font-bold text-rutas-verde">
              No hay reservas para mostrar
            </h2>

            <p className="mt-2 text-gray-500">
              Las solicitudes de los turistas apareceran aqui.
            </p>

          </div>

        ) : (

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {reservas.map((reserva) => (
              <ReservaRecibidaCard
                key={reserva.id_reserva}
                reserva={reserva}
                procesando={procesando}
                onVerDetalle={verDetalle}
                onCambiarEstado={cambiarEstado}
              />
            ))}

          </div>

        )}

        {/* PAGINACION */}

        {totalPaginas > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-4">

            <button
              type="button"
              disabled={
                pagina <= 1 ||
                cargando ||
                procesando
              }
              onClick={() => {
                setDetalle(null)
                setPagina((valor) => valor - 1)
              }}
              className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
              Anterior
            </button>

            <span className="font-semibold text-rutas-verde">
              Pagina {pagina} de {totalPaginas}
            </span>

            <button
              type="button"
              disabled={
                pagina >= totalPaginas ||
                cargando ||
                procesando
              }
              onClick={() => {
                setDetalle(null)
                setPagina((valor) => valor + 1)
              }}
              className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 disabled:opacity-40"
            >
              Siguiente
              <ChevronRight size={18} />
            </button>

          </div>
        )}

      </main>

      <Footer />

    </div>
  )
}
