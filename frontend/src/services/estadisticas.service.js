import api from './api';

export async function obtenerEstadisticasPrestador(
  token,
  filtros = {},
) {
  if (!token) {
    throw new Error('Se requiere una sesion activa');
  }

  const params = {};

  if (filtros.fecha_desde) {
    params.fecha_desde = filtros.fecha_desde;
  }

  if (filtros.fecha_hasta) {
    params.fecha_hasta = filtros.fecha_hasta;
  }

  const respuesta = await api.get(
    '/estadisticas/prestador',
    {
      params,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return respuesta.data;
}
