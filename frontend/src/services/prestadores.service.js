import api from './api'

export async function obtenerPrestadores(filtros = {}) {
  const respuesta = await api.get('/prestadores', {
    params: filtros,
  })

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

export async function solicitarRegistroPrestador(datos, token) {
  const respuesta = await api.post(
    '/prestadores',
    datos,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return respuesta.data
}
