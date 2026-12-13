import api from './api'

export async function crearReserva(datos, token) {
  const respuesta = await api.post('/reservas', datos, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return respuesta.data
}

export async function obtenerMisReservas(token, filtros = {}) {
  const respuesta = await api.get('/reservas/mis-reservas', {
    params: filtros,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return respuesta.data
}

export async function obtenerReservaPorId(id, token) {
  const respuesta = await api.get(`/reservas/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return respuesta.data
}

export async function cancelarReserva(id, token) {
  const respuesta = await api.patch(
    `/reservas/${id}/cancelar`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return respuesta.data
}
