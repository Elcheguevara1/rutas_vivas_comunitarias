import api from './api'

export async function obtenerExperiencias(filtros = {}) {
  const respuesta = await api.get('/experiencias', {
    params: filtros,
  })

  return respuesta.data
}

export async function obtenerExperienciaPorId(id) {
  const respuesta = await api.get(`/experiencias/${id}`)
  return respuesta.data
}

export async function obtenerDisponibilidad(id, filtros = {}) {
  const respuesta = await api.get(
    `/experiencias/${id}/disponibilidad`,
    { params: filtros }
  )

  return respuesta.data
}
