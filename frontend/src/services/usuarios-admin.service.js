import api from './api'

function obtenerHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
  }
}

export async function obtenerUsuariosAdmin(
  token,
  filtros = {}
) {
  const { data } = await api.get(
    '/usuarios/admin',
    {
      headers: obtenerHeaders(token),
      params: filtros,
    }
  )

  return data
}

export async function obtenerUsuarioAdmin(
  id,
  token
) {
  const { data } = await api.get(
    `/usuarios/admin/${id}`,
    {
      headers: obtenerHeaders(token),
    }
  )

  return data
}

export async function actualizarEstadoUsuario(
  id,
  activo,
  token
) {
  if (typeof activo !== 'boolean') {
    throw new Error(
      'El estado debe ser un valor booleano'
    )
  }

  const { data } = await api.patch(
    `/usuarios/admin/${id}/estado`,
    { activo },
    {
      headers: obtenerHeaders(token),
    }
  )

  return data
}