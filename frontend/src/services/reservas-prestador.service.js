
import api from './api'

function autorizacion(token) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
}

// Consultar las reservas recibidas por el prestador.

export async function obtenerReservasPrestador(
  token,
  filtros = {}
) {
  const respuesta = await api.get(
    '/reservas/prestador',
    {
      ...autorizacion(token),
      params: filtros,
    }
  )

  return respuesta.data
}

// Consultar el detalle de una reserva.

export async function obtenerDetalleReservaPrestador(
  id,
  token
) {
  const respuesta = await api.get(
    `/reservas/${id}`,
    autorizacion(token)
  )

  return respuesta.data
}

// Actualizar el estado de una reserva.

export async function actualizarEstadoReserva(
  id,
  estado,
  token
) {
  const estadosPermitidos = [
    'confirmada',
    'rechazada',
    'completada',
  ]

  if (!estadosPermitidos.includes(estado)) {
    throw new Error('Estado de reserva no permitido.')
  }

  const respuesta = await api.patch(
    `/reservas/${id}/estado`,
    { estado },
    autorizacion(token)
  )

  return respuesta.data
}
