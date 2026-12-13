import api from './api'

export async function obtenerPrestadores() {
  const respuesta = await api.get('/prestadores')
  return respuesta.data
}

export async function obtenerPrestadorPorId(id) {
  const respuesta = await api.get(`/prestadores/${id}`)
  return respuesta.data
}

export async function obtenerExperienciasPrestador(id) {
  const respuesta = await api.get(
    `/prestadores/${id}/experiencias`
  )
  return respuesta.data
}
