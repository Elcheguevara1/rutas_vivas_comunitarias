import api from './api'

export async function registrarUsuario(datos) {
  const respuesta = await api.post('/auth/register', datos)
  return respuesta.data
}

export async function iniciarSesion(credenciales) {
  const respuesta = await api.post('/auth/login', credenciales)
  return respuesta.data
}

export async function obtenerPerfil(token) {
  const respuesta = await api.get('/auth/profile', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return respuesta.data
}

export function obtenerMensajeError(error) {
  const mensaje = error.response?.data?.message

  if (Array.isArray(mensaje)) {
    return mensaje.join('. ')
  }

  if (typeof mensaje === 'string') {
    return mensaje
  }

  if (error.response?.status === 429) {
    return 'Demasiados intentos. Espera un minuto.'
  }

  if (error.response?.status === 401) {
    return 'Correo o contraseña incorrectos.'
  }

  if (!error.response) {
    return 'No se pudo conectar con el servidor.'
  }

  return 'Ocurrio un error inesperado.'
}
