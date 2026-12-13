import api from './api'

export { obtenerDisponibilidad } from './experiencias.service'

function autorizacion(token) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
}

export async function obtenerDisponibilidadGestion(id, token) {
  const respuesta = await api.get(
    `/experiencias/${id}/disponibilidad/gestion`,
    autorizacion(token)
  )

  return respuesta.data
}

export async function crearDisponibilidad(id, datos, token) {
  const respuesta = await api.post(
    `/experiencias/${id}/disponibilidad`,
    datos,
    autorizacion(token)
  )

  return respuesta.data
}

export async function actualizarDisponibilidad(id, datos, token) {
  const respuesta = await api.patch(
    `/disponibilidad/${id}`,
    datos,
    autorizacion(token)
  )

  return respuesta.data
}

export async function cambiarEstadoDisponibilidad(id, activo, token) {
  const respuesta = await api.patch(
    `/disponibilidad/${id}/estado`,
    { activo },
    autorizacion(token)
  )

  return respuesta.data
}
