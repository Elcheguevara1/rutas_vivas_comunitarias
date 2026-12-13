
import {
  useEffect,
  useState,
} from 'react'

import { Link } from 'react-router-dom'

import {
  Users,
  Store,
  Map,
  MapPin,
  Compass,
  Ticket,
  CalendarDays,
  ChartPie,
  Wallet,
  Clock,
  CheckCircle,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'

import AdminLayout from '../../layouts/AdminLayout'

import useAuth from '../../hooks/useAuth'

import {
  obtenerEstadisticasAdmin,
} from '../../services/admin.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

import {
  formatearPrecio,
  formatearFecha,
} from '../../utils/formatos'

import IndicadorEstadistico from '../../components/estadisticas/IndicadorEstadistico'

import FiltroPeriodo from '../../components/estadisticas/FiltroPeriodo'

import GraficoDistribucion from '../../components/estadisticas/GraficoDistribucion'

import GraficoEvolucion from '../../components/estadisticas/GraficoEvolucion'

import GraficoExperiencias from '../../components/estadisticas/GraficoExperiencias'

import GraficoUsuarios from '../../components/admin/GraficoUsuarios'

import GraficoPrestadores from '../../components/admin/GraficoPrestadores'

import TablaReservasRecientes from '../../components/admin/TablaReservasRecientes'

import SolicitudesPendientes from '../../components/admin/SolicitudesPendientes'

export default function AdminDashboard() {
  const { usuario, token } = useAuth()

  const [datos, setDatos] = useState(null)

  const [filtros, setFiltros] = useState({})

  const [cargando, setCargando] = useState(true)

  const [error, setError] = useState('')

  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let vigente = true

    Promise.resolve().then(async () => {
      if (!vigente) return

      setCargando(true)
      setError('')
      setDatos(null)

      try {
        const respuesta =
          await obtenerEstadisticasAdmin(
            token,
            filtros
          )

        if (vigente) {
          setDatos(respuesta)
        }
      } catch (err) {
        if (vigente) {
          setError(
            obtenerMensajeError(err)
          )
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
  }, [token, filtros, revision])

  function actualizar() {
    setRevision((valor) => valor + 1)
  }

  const i = datos?.indicadores

  const indicadoresGlobales = i ? [
    {
      titulo: 'Usuarios registrados',
      valor: i.usuarios_totales,
      descripcion:
        `${i.usuarios_activos} activos`,
      icono: Users,
      variante: 'verde',
    },
    {
      titulo: 'Prestadores',
      valor: i.prestadores_totales,
      descripcion:
        `${i.prestadores_aprobados} aprobados`,
      icono: Store,
      variante: 'terracota',
    },
    {
      titulo: 'Rutas turisticas',
      valor: i.rutas_totales,
      descripcion:
        `${i.rutas_activas} activas`,
      icono: Map,
      variante: 'verde',
    },
    {
      titulo: 'Puntos de interes',
      valor: i.puntos_totales,
      descripcion:
        `${i.puntos_activos} activos`,
      icono: MapPin,
      variante: 'dorado',
    },
    {
      titulo: 'Experiencias',
      valor: i.experiencias_totales,
      descripcion:
        `${i.experiencias_activas} activas`,
      icono: Compass,
      variante: 'azul',
    },
    {
      titulo: 'Reservas historicas',
      valor: i.reservas_historicas,
      descripcion:
        'Total acumulado del sistema',
      icono: Ticket,
      variante: 'terracota',
    },
    {
      titulo: 'Horarios historicos',
      valor: i.horarios_historicos,
      descripcion:
        'Disponibilidad registrada',
      icono: CalendarDays,
      variante: 'verde',
    },
    {
      titulo: 'Solicitudes pendientes',
      valor: i.prestadores_pendientes,
      descripcion:
        'Prestadores por evaluar',
      icono: Clock,
      variante: 'dorado',
    },
  ] : []

  const indicadoresPeriodo = i ? [
    {
      titulo: 'Reservas del periodo',
      valor: i.total_reservas,
      descripcion:
        'Segun fecha programada',
      icono: Ticket,
      variante: 'verde',
    },
    {
      titulo: 'Reservas pendientes',
      valor: i.reservas_pendientes,
      descripcion:
        'En espera de confirmacion',
      icono: Clock,
      variante: 'dorado',
    },
    {
      titulo: 'Reservas confirmadas',
      valor: i.reservas_confirmadas,
      descripcion:
        'Reservas aceptadas',
      icono: CheckCircle,
      variante: 'verde',
    },
    {
      titulo: 'Reservas completadas',
      valor: i.reservas_completadas,
      descripcion:
        'Experiencias finalizadas',
      icono: CheckCircle,
      variante: 'azul',
    },
    {
      titulo: 'Visitantes confirmados',
      valor: i.visitantes_confirmados,
      descripcion:
        'Confirmados y completados',
      icono: Users,
      variante: 'verde',
    },
    {
      titulo: 'Importe pendiente',
      valor: formatearPrecio(
        i.importe_pendiente
      ),
      descripcion:
        'Valor de reservas pendientes',
      icono: Wallet,
      variante: 'dorado',
    },
    {
      titulo: 'Importe confirmado',
      valor: formatearPrecio(
        i.importe_confirmado
      ),
      descripcion:
        'No representa pagos cobrados',
      icono: Wallet,
      variante: 'verde',
    },
    {
      titulo: 'Ocupacion de cupos',
      valor:
        `${Number(i.ocupacion_porcentaje).toFixed(2)}%`,
      descripcion:
        'Cupos comprometidos del periodo',
      icono: ChartPie,
      variante: 'terracota',
    },
  ] : []

  const ocupacion = Math.min(
    100,
    Math.max(
      0,
      Number(i?.ocupacion_porcentaje || 0)
    )
  )

  return (
    <AdminLayout titulo="Dashboard general">

      <div className="space-y-8">

        {/* Bienvenida */}

        <section className="rounded-2xl bg-[#235743] p-6 text-white shadow-sm md:p-8">

          <div className="flex flex-wrap items-center justify-between gap-5">

            <div>
              <div className="mb-3 flex items-center gap-2 text-sm text-[#E7B65D]">
                <ShieldCheck size={20} />
                Administracion general
              </div>

              <h1 className="text-2xl font-bold md:text-3xl">
                Bienvenido, {usuario?.nombres}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80">
                Supervisa los usuarios, prestadores,
                rutas turisticas, experiencias y
                reservas de Rutas Vivas Comunitarias
                desde un solo lugar.
              </p>
            </div>

            <button
              type="button"
              onClick={actualizar}
              disabled={cargando}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={
                  cargando ? 'animate-spin' : ''
                }
              />

              Actualizar datos
            </button>

          </div>
        </section>

        {/* Filtro de fechas */}

        <FiltroPeriodo
          onConsultar={setFiltros}
          cargando={cargando}
        />

        {/* Estado de carga */}

        {cargando && (
          <div
            role="status"
            className="rounded-2xl bg-white p-12 text-center shadow-sm"
          >
            <RefreshCw
              size={36}
              className="mx-auto mb-4 animate-spin text-[#235743]"
            />

            <p className="font-semibold text-[#235743]">
              Consultando estadisticas generales...
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Obteniendo datos desde PostgreSQL.
            </p>
          </div>
        )}

        {/* Manejo de errores */}

        {error && !cargando && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6"
          >
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle />

              <h2 className="font-bold">
                No se pudieron cargar los datos
              </h2>
            </div>

            <p className="mt-3 text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={actualizar}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Reintentar
            </button>
          </div>
        )}

        {datos && i && !cargando && (
          <>

            {/* Indicadores globales */}

            <section>
              <h2 className="text-xl font-bold text-[#235743]">
                Resumen general del sistema
              </h2>

              <p className="mb-5 mt-1 text-sm text-gray-500">
                Indicadores globales acumulados.
                No dependen del filtro de fechas.
              </p>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {indicadoresGlobales.map((item) => (
                  <IndicadorEstadistico
                    key={item.titulo}
                    {...item}
                  />
                ))}
              </div>
            </section>

            {/* Distribucion global */}

            <section className="grid gap-5 xl:grid-cols-2">

              <GraficoUsuarios
                datos={datos.distribucion_usuarios}
              />

              <GraficoPrestadores
                datos={datos.distribucion_prestadores}
              />

            </section>

            {/* Indicadores del periodo */}

            <section>

              <div className="mb-5 rounded-xl border border-[#235743]/15 bg-white p-4">

                <div className="flex items-center gap-2 font-semibold text-[#235743]">
                  <CalendarDays size={20} />
                  Periodo seleccionado
                </div>

                <p className="mt-2 text-sm text-gray-600">
                  {formatearFecha(
                    datos.periodo.fecha_desde
                  )}

                  {' al '}

                  {formatearFecha(
                    datos.periodo.fecha_hasta
                  )}

                  {' · '}

                  {datos.periodo.dias} dias
                </p>
              </div>

              <h2 className="text-xl font-bold text-[#235743]">
                Indicadores del periodo
              </h2>

              <p className="mb-5 mt-1 text-sm text-gray-500">
                Reservas y disponibilidad segun
                las fechas programadas.
              </p>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {indicadoresPeriodo.map((item) => (
                  <IndicadorEstadistico
                    key={item.titulo}
                    {...item}
                  />
                ))}
              </div>

            </section>

            {/* Graficos de reservas */}

            <section className="grid gap-5 xl:grid-cols-2">

              <GraficoEvolucion
                datos={datos.evolucion_reservas}
              />

              <GraficoDistribucion
                datos={datos.distribucion_reservas}
              />

            </section>

            {/* Capacidad turistica */}

            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-[#235743]">
                Capacidad turistica
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Capacidad registrada durante el periodo
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">

                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-sm text-gray-500">
                    Capacidad total
                  </p>

                  <p className="mt-2 text-3xl font-bold text-gray-800">
                    {i.capacidad_total}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-sm text-gray-500">
                    Cupos disponibles
                  </p>

                  <p className="mt-2 text-3xl font-bold text-[#235743]">
                    {i.cupos_disponibles}
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="text-sm text-gray-500">
                    Cupos comprometidos
                  </p>

                  <p className="mt-2 text-3xl font-bold text-[#B87545]">
                    {i.cupos_comprometidos}
                  </p>
                </div>

              </div>

              <div className="mt-6">

                <div className="mb-2 flex justify-between text-sm font-semibold">
                  <span>Ocupacion</span>

                  <span>
                    {ocupacion.toFixed(2)}%
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Ocupacion de cupos"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={ocupacion}
                  className="h-5 overflow-hidden rounded-full bg-gray-100"
                >
                  <div
                    className="h-full rounded-full bg-[#235743]"
                    style={{
                      width: `${ocupacion}%`,
                    }}
                  />
                </div>

              </div>

              <p className="mt-4 text-xs leading-relaxed text-gray-500">
                Incluye horarios activos e inactivos
                del periodo. Los cupos comprometidos
                incluyen reservas pendientes y no
                representan asistencia efectiva.
              </p>

            </section>

            {/* Ranking */}

            <GraficoExperiencias
              datos={datos.ranking_experiencias}
            />

            {/* Actividad reciente */}

            <section className="grid gap-5 2xl:grid-cols-3">

              <div className="min-w-0 2xl:col-span-2">
                <TablaReservasRecientes
                  datos={datos.ultimas_reservas}
                />
              </div>

              <SolicitudesPendientes
                datos={datos.solicitudes_recientes}
                total={i.prestadores_pendientes}
              />

            </section>

            {/* Indicadores complementarios */}

            <section>
              <h2 className="mb-5 text-xl font-bold text-[#235743]">
                Indicadores complementarios
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <IndicadorEstadistico
                  titulo="Tasa de confirmacion"
                  valor={`${Number(i.tasa_confirmacion).toFixed(2)}%`}
                  descripcion="Confirmadas y completadas"
                  icono={CheckCircle}
                  variante="verde"
                />

                <IndicadorEstadistico
                  titulo="Tasa de cancelacion"
                  valor={`${Number(i.tasa_cancelacion).toFixed(2)}%`}
                  descripcion="Reservas canceladas"
                  icono={Ticket}
                  variante="rojo"
                />

                <IndicadorEstadistico
                  titulo="Visitantes completados"
                  valor={i.visitantes_completados}
                  descripcion="Experiencias finalizadas"
                  icono={Users}
                  variante="azul"
                />

                <IndicadorEstadistico
                  titulo="Importe completado"
                  valor={formatearPrecio(
                    i.importe_completado
                  )}
                  descripcion="Valor de reservas completadas"
                  icono={Wallet}
                  variante="terracota"
                />

              </div>
            </section>

            {/* Acceso rapido */}

            <section className="rounded-2xl bg-white p-6 shadow-sm">

              <h2 className="text-lg font-bold text-[#235743]">
                Accesos rapidos
              </h2>

              <Link
                to="/admin/prestadores"
                className="mt-4 inline-flex items-center gap-3 rounded-xl bg-[#235743] px-5 py-3 text-sm font-semibold text-white hover:bg-[#193E30]"
              >
                <Store size={20} />

                Gestion de prestadores

                <ArrowRight size={18} />
              </Link>

            </section>

            {/* Informacion de actualizacion */}

            <div className="rounded-xl border border-gray-200 bg-white p-4 text-xs leading-relaxed text-gray-500">

              <p>
                Fuente: base de datos PostgreSQL.
                Zona horaria: America/Lima.
              </p>

              <p className="mt-1">
                Los importes corresponden a valores
                de reservas, no a ingresos cobrados.
              </p>

              <p className="mt-1">
                Ultima consulta:
                {' '}
                {new Date(
                  datos.fecha_generacion
                ).toLocaleString(
                  'es-PE',
                  {
                    timeZone: 'America/Lima',
                  }
                )}
              </p>

            </div>

          </>
        )}

      </div>

    </AdminLayout>
  )
}
