
import api from './api'

// Obtener los prestadores registrados.

export async function obtenerPrestadoresAdmin(token) {
  const respuesta = await api.get(
    '/prestadores/admin/listado',
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return respuesta.data
}

// Actualizar el estado de un prestador.

export async function actualizarEstadoPrestador(
  id,
  estado,
  token
) {
  const respuesta = await api.patch(
    `/prestadores/${id}/estado`,
    { estado },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return respuesta.data
}

// Obtener las estadisticas generales.

export async function obtenerEstadisticasAdmin(
  token,
  filtros = {}
) {
  const params = {}

  if (filtros.fecha_desde) {
    params.fecha_desde = filtros.fecha_desde
  }

  if (filtros.fecha_hasta) {
    params.fecha_hasta = filtros.fecha_hasta
  }

  const respuesta = await api.get(
    '/estadisticas/admin',
    {
      params,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return respuesta.data
}
