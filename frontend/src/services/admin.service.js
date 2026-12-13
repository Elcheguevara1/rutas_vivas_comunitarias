import api from './api'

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
