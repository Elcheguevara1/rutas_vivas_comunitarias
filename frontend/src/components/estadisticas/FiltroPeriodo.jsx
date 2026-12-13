import { useState } from 'react';
import { CalendarDays, Search } from 'lucide-react';

function fechaLima() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const obtener = (tipo) =>
    partes.find((parte) => parte.type === tipo)?.value;

  return `${obtener('year')}-${obtener('month')}-${obtener('day')}`;
}

function sumarDias(fecha, dias) {
  const resultado = new Date(`${fecha}T00:00:00Z`);

  resultado.setUTCDate(
    resultado.getUTCDate() + dias,
  );

  return resultado.toISOString().slice(0, 10);
}

function obtenerRango(opcion) {
  const hoy = fechaLima();

  if (opcion === 'mes') {
    const inicio = `${hoy.slice(0, 7)}-01`;

    const [anio, mes] = hoy.split('-').map(Number);

    const fin = new Date(
      Date.UTC(anio, mes, 0),
    ).toISOString().slice(0, 10);

    return {
      fecha_desde: inicio,
      fecha_hasta: fin,
    };
  }

  if (opcion === 'proximos30') {
    return {
      fecha_desde: hoy,
      fecha_hasta: sumarDias(hoy, 29),
    };
  }

  const dias = Number(opcion);

  return {
    fecha_desde: sumarDias(hoy, -(dias - 1)),
    fecha_hasta: hoy,
  };
}

export default function FiltroPeriodo({
  onConsultar,
  cargando = false,
}) {
  const [opcion, setOpcion] = useState('30');

  const [fechas, setFechas] = useState(
    () => obtenerRango('30'),
  );

  const [error, setError] = useState('');

  function cambiarPeriodo(evento) {
    const valor = evento.target.value;

    setOpcion(valor);
    setError('');

    if (valor !== 'personalizado') {
      setFechas(obtenerRango(valor));
    }
  }

  function cambiarFecha(evento) {
    const { name, value } = evento.target;

    setOpcion('personalizado');

    setFechas((actual) => ({
      ...actual,
      [name]: value,
    }));

    setError('');
  }

  function consultar(evento) {
    evento.preventDefault();

    setError('');

    if (!fechas.fecha_desde || !fechas.fecha_hasta) {
      setError('Selecciona ambas fechas.');
      return;
    }

    if (fechas.fecha_desde > fechas.fecha_hasta) {
      setError(
        'La fecha inicial no puede ser posterior a la final.',
      );
      return;
    }

    const inicio = Date.parse(
      `${fechas.fecha_desde}T00:00:00Z`,
    );

    const fin = Date.parse(
      `${fechas.fecha_hasta}T00:00:00Z`,
    );

    const dias = (fin - inicio) / 86400000 + 1;

    if (!Number.isFinite(dias) || dias > 366) {
      setError('El periodo maximo es de 366 dias.');
      return;
    }

    onConsultar({ ...fechas });
  }

  return (
    <form
      onSubmit={consultar}
      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2 text-rutas-verde">

        <CalendarDays size={22} />

        <h2 className="text-lg font-bold">
          Periodo de consulta
        </h2>

      </div>

      <fieldset
        disabled={cargando}
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
      >

        <label className="block text-sm font-medium text-gray-700">

          Periodo

          <select
            value={opcion}
            onChange={cambiarPeriodo}
            className="mt-2 w-full rounded-xl border border-gray-300 bg-white p-3"
          >
            <option value="7">Ultimos 7 dias</option>
            <option value="30">Ultimos 30 dias</option>
            <option value="90">Ultimos 90 dias</option>
            <option value="mes">Mes actual completo</option>
            <option value="proximos30">Proximos 30 dias</option>
            <option value="personalizado">Personalizado</option>
          </select>

        </label>

        <label className="block text-sm font-medium text-gray-700">

          Fecha inicial

          <input
            type="date"
            name="fecha_desde"
            value={fechas.fecha_desde}
            onChange={cambiarFecha}
            required
            className="mt-2 w-full rounded-xl border border-gray-300 p-3"
          />

        </label>

        <label className="block text-sm font-medium text-gray-700">

          Fecha final

          <input
            type="date"
            name="fecha_hasta"
            value={fechas.fecha_hasta}
            onChange={cambiarFecha}
            required
            className="mt-2 w-full rounded-xl border border-gray-300 p-3"
          />

        </label>

        <div className="flex items-end">

          <button
            type="submit"
            disabled={cargando}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rutas-verde p-3 font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            <Search size={18} />

            {cargando ? 'Consultando...' : 'Consultar'}

          </button>

        </div>

      </fieldset>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <p className="mt-4 text-xs text-gray-500">
        Las estadisticas se calculan segun la fecha
        programada de las experiencias. Zona horaria:
        America/Lima.
      </p>

    </form>
  );
}
