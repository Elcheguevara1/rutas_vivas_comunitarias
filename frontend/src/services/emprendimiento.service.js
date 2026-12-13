
import api from './api'

// Consultar el emprendimiento propio.

export async function obtenerMiEmprendimiento(token) {
  const respuesta = await api.get(
    '/prestadores/mi-emprendimiento',
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return respuesta.data
}

// Actualizar la informacion comercial.

export async function actualizarMiEmprendimiento(
  datos,
  token
) {
  const respuesta = await api.patch(
    '/prestadores/mi-emprendimiento',
    datos,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return respuesta.data
}
