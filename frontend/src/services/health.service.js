
import api from './api'

export async function obtenerEstadoSistema() {
  const respuesta = await api.get('/health')

  return respuesta.data
}
