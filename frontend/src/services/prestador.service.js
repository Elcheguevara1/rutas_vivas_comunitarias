import api from './api'

function autorizacion(token) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
}

export async function obtenerMisExperiencias(token) {
  const respuesta = await api.get(
    '/experiencias/mis-experiencias',
    autorizacion(token)
  )

  return respuesta.data
}

export async function obtenerMiExperiencia(id, token) {
  const respuesta = await obtenerMisExperiencias(token)

  const experiencia = respuesta.experiencias.find(
    (item) => String(item.id_experiencia) === String(id)
  )

  if (!experiencia) {
    throw new Error('Experiencia propia no encontrada')
  }

  return experiencia
}

export async function crearExperiencia(datos, token) {
  const respuesta = await api.post(
    '/experiencias',
    datos,
    autorizacion(token)
  )

  return respuesta.data
}

export async function actualizarExperiencia(id, datos, token) {
  const respuesta = await api.patch(
    `/experiencias/${id}`,
    datos,
    autorizacion(token)
  )

  return respuesta.data
}

export async function cambiarEstadoExperiencia(id, activo, token) {
  const respuesta = await api.patch(
    `/experiencias/${id}/estado`,
    { activo },
    autorizacion(token)
  )

  return respuesta.data
}
