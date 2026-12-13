import api from './api'

export async function obtenerRutas() {
  const respuesta = await api.get('/rutas')

  return respuesta.data
}

export async function obtenerRutaPorId(id) {
  const respuesta = await api.get(`/rutas/${id}`)

  return respuesta.data
}

export async function obtenerPuntosInteres(idRuta) {
  const respuesta = await api.get(
    `/rutas/${idRuta}/puntos`
  )

  return respuesta.data
}
