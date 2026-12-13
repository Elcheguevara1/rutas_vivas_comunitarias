import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  CheckCircle,
  Clock,
  Compass,
  RefreshCw,
  Ticket,
  Users,
  Wallet,
  XCircle,
  PieChart,
  AlertCircle,
} from 'lucide-react';

import Navbar from '../../components/navigation/Navbar';
import Footer from '../../components/navigation/Footer';

import useAuth from '../../hooks/useAuth';

import {
  obtenerEstadisticasPrestador,
} from '../../services/estadisticas.service';

import {
  obtenerMensajeError,
} from '../../services/auth.service';

import {
  formatearPrecio,
  formatearFecha,
} from '../../utils/formatos';

import IndicadorEstadistico from '../../components/estadisticas/IndicadorEstadistico';
import FiltroPeriodo from '../../components/estadisticas/FiltroPeriodo';
import GraficoEvolucion from '../../components/estadisticas/GraficoEvolucion';
import GraficoDistribucion from '../../components/estadisticas/GraficoDistribucion';
import GraficoExperiencias from '../../components/estadisticas/GraficoExperiencias';
import GraficoOcupacion from '../../components/estadisticas/GraficoOcupacion';

function numero(valor) {
  return new Intl.NumberFormat('es-PE').format(
    Number(valor || 0),
  );
}

function porcentaje(valor) {
  return `${Number(valor || 0).toFixed(2)}%`;
}

export default function EstadisticasPrestadorPage() {
  const { token } = useAuth();

  const [datos, setDatos] = useState(null);
  const [filtros, setFiltros] = useState({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let activo = true;

    Promise.resolve().then(async () => {
      if (!activo) return;

      setCargando(true);
      setError('');
      setDatos(null);

      try {
        const respuesta =
          await obtenerEstadisticasPrestador(
            token,
            filtros,
          );

        if (activo) {
          setDatos(respuesta);
        }
      } catch (err) {
        if (activo) {
          setError(obtenerMensajeError(err));
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    });

    return () => {
      activo = false;
    };
  }, [token, filtros, revision]);

  function consultar(nuevosFiltros) {
    setFiltros(nuevosFiltros);
  }

  function actualizar() {
    setRevision((actual) => actual + 1);
  }

  const i = datos?.indicadores || {};

  const indicadores = [
    {
      titulo: 'Reservas totales',
      valor: numero(i.total_reservas),
      descripcion: 'Solicitudes del periodo seleccionado',
      icono: Ticket,
      variante: 'verde',
    },
    {
      titulo: 'Reservas pendientes',
      valor: numero(i.reservas_pendientes),
      descripcion: 'Pendientes de respuesta',
      icono: Clock,
      variante: 'dorado',
    },
    {
      titulo: 'Reservas confirmadas',
      valor: numero(i.reservas_confirmadas),
      descripcion: 'Reservas actualmente confirmadas',
      icono: CheckCircle,
      variante: 'verde',
    },
    {
      titulo: 'Reservas completadas',
      valor: numero(i.reservas_completadas),
      descripcion: 'Servicios marcados como completados',
      icono: CheckCircle,
      variante: 'azul',
    },
    {
      titulo: 'Reservas rechazadas',
      valor: numero(i.reservas_rechazadas),
      descripcion: 'Solicitudes rechazadas',
      icono: XCircle,
      variante: 'rojo',
    },
    {
      titulo: 'Reservas canceladas',
      valor: numero(i.reservas_canceladas),
      descripcion: 'Reservas canceladas',
      icono: XCircle,
      variante: 'gris',
    },
    {
      titulo: 'Visitantes confirmados',
      valor: numero(i.visitantes_confirmados),
      descripcion: 'Personas en reservas confirmadas o completadas',
      icono: Users,
      variante: 'azul',
    },
    {
      titulo: 'Clientes confirmados',
      valor: numero(i.clientes_confirmados),
      descripcion: 'Usuarios distintos con reservas confirmadas o completadas',
      icono: Users,
      variante: 'terracota',
    },
    {
      titulo: 'Importe pendiente',
      valor: formatearPrecio(i.importe_pendiente || 0),
      descripcion: 'Valor de las reservas pendientes',
      icono: Wallet,
      variante: 'dorado',
    },
    {
      titulo: 'Importe confirmado',
      valor: formatearPrecio(i.importe_confirmado || 0),
      descripcion: 'Valor de reservas confirmadas o completadas',
      icono: Wallet,
      variante: 'verde',
    },
    {
      titulo: 'Experiencias activas',
      valor: numero(i.experiencias_activas),
      descripcion: `${numero(i.experiencias_totales)} experiencias registradas actualmente`,
      icono: Compass,
      variante: 'terracota',
    },
    {
      titulo: 'Ocupación de cupos',
      valor: porcentaje(i.ocupacion_porcentaje),
      descripcion: 'Capacidad comprometida del periodo',
      icono: PieChart,
      variante: 'verde',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-rutas-crema">

      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">

        <Link
          to="/prestador"
          className="mb-6 inline-flex items-center gap-2 font-semibold text-rutas-verde hover:underline"
        >
          <ArrowLeft size={18} />
          Volver al panel
        </Link>

        <header className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">

          <div>
            <div className="mb-2 flex items-center gap-3 text-rutas-verde">
              <BarChart3 size={32} />

              <h1 className="text-2xl font-bold sm:text-3xl">
                Estadísticas de mi emprendimiento
              </h1>
            </div>

            <p className="text-gray-600">
              Consulta el rendimiento de tus experiencias,
              reservas y disponibilidad.
            </p>

            {datos?.prestador && (
              <p className="mt-2 font-semibold text-rutas-terracota">
                {datos.prestador.nombre_comercial}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={actualizar}
            disabled={cargando}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rutas-verde bg-white px-4 py-3 font-semibold text-rutas-verde hover:bg-green-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={cargando ? 'animate-spin' : ''}
            />
            Actualizar
          </button>

        </header>

        <FiltroPeriodo
          onConsultar={consultar}
          cargando={cargando}
        />

        {cargando && (
          <div
            role="status"
            className="my-8 rounded-2xl bg-white p-12 text-center shadow-sm"
          >
            <RefreshCw
              size={32}
              className="mx-auto mb-4 animate-spin text-rutas-verde"
            />
            <p className="font-semibold text-rutas-verde">
              Consultando estadísticas...
            </p>
          </div>
        )}

        {!cargando && error && (
          <div
            role="alert"
            className="my-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700"
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={22} />
              <h2 className="font-bold">
                No se pudieron cargar las estadísticas
              </h2>
            </div>

            <p className="mt-2 text-sm">{error}</p>

            <button
              type="button"
              onClick={actualizar}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && datos && (
          <div className="mt-8 space-y-8">

            <section className="rounded-2xl border border-green-100 bg-green-50 p-4">

              <div className="flex items-center gap-2 font-semibold text-rutas-verde">
                <CalendarDays size={20} />
                Periodo analizado
              </div>

              <p className="mt-2 text-sm text-gray-700">
                Desde {formatearFecha(datos.periodo.fecha_desde)}
                {' hasta '}
                {formatearFecha(datos.periodo.fecha_hasta)}
                {' - '}
                {datos.periodo.dias} días
              </p>

            </section>

            <section>

              <h2 className="mb-4 text-xl font-bold text-rutas-verde">
                Indicadores principales
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {indicadores.map((indicador) => (
                  <IndicadorEstadistico
                    key={indicador.titulo}
                    {...indicador}
                  />
                ))}

              </div>

            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

              <h2 className="mb-5 text-lg font-bold text-rutas-verde">
                Resumen de disponibilidad
              </h2>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

                {[
                  ['Capacidad total', i.capacidad_total],
                  ['Cupos disponibles', i.cupos_disponibles],
                  ['Cupos comprometidos', i.cupos_comprometidos],
                  ['Horarios registrados', i.horarios_totales],
                ].map(([titulo, valor]) => (
                  <div
                    key={titulo}
                    className="rounded-xl bg-gray-50 p-4 text-center"
                  >
                    <p className="text-2xl font-bold text-rutas-verde">
                      {numero(valor)}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {titulo}
                    </p>
                  </div>
                ))}

              </div>

            </section>

            <div className="grid gap-6 xl:grid-cols-3">

              <div className="min-w-0 xl:col-span-2">
                <GraficoEvolucion
                  datos={datos.evolucion_reservas || []}
                />
              </div>

              <GraficoDistribucion
                datos={datos.distribucion_reservas || []}
              />

            </div>

            <div className="grid gap-6 lg:grid-cols-2">

              <GraficoExperiencias
                datos={datos.ranking_experiencias || []}
              />

              <GraficoOcupacion
                datos={datos.ocupacion_experiencias || []}
              />

            </div>

            <section>

              <h2 className="mb-4 text-xl font-bold text-rutas-verde">
                Indicadores complementarios
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <IndicadorEstadistico
                  titulo="Tasa de confirmación"
                  valor={porcentaje(i.tasa_confirmacion)}
                  descripcion="Confirmadas o completadas respecto al total"
                  icono={CheckCircle}
                />

                <IndicadorEstadistico
                  titulo="Tasa de cancelación"
                  valor={porcentaje(i.tasa_cancelacion)}
                  descripcion="Canceladas respecto al total"
                  icono={XCircle}
                  variante="rojo"
                />

                <IndicadorEstadistico
                  titulo="Visitantes completados"
                  valor={numero(i.visitantes_completados)}
                  descripcion="Personas en reservas completadas"
                  icono={Users}
                  variante="azul"
                />

                <IndicadorEstadistico
                  titulo="Importe completado"
                  valor={formatearPrecio(i.importe_completado || 0)}
                  descripcion="Valor de reservas completadas"
                  icono={Wallet}
                  variante="dorado"
                />

              </div>

            </section>

            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">

              <h2 className="mb-2 font-bold">
                Consideraciones de los indicadores
              </h2>

              <p>
                Los importes representan el valor de las reservas,
                no pagos efectivamente recibidos.
                La ocupación incluye cupos comprometidos por
                reservas pendientes, confirmadas o completadas.
                Los indicadores de experiencias activas reflejan
                su estado actual.
              </p>

              <p className="mt-2">
                La capacidad incluye los horarios registrados
                dentro del periodo, incluso los inactivos.
              </p>

            </section>

            {datos.fecha_generacion && (
              <p className="text-right text-xs text-gray-500">
                Última consulta:
                {' '}
                {new Date(datos.fecha_generacion).toLocaleString(
                  'es-PE',
                  { timeZone: 'America/Lima' },
                )}
              </p>
            )}

          </div>
        )}

      </main>

      <Footer />

    </div>
  );
}
