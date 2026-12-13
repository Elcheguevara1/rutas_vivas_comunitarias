import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react'

import { AuthContext } from './AuthContext'
import api from '../services/api'

import {
  iniciarSesion,
  registrarUsuario,
  obtenerPerfil,
} from '../services/auth.service'

function obtenerExpiracion(token) {
  try {
    const contenido = token.split('.')[1]

    const base64 = contenido
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const datos = JSON.parse(atob(base64))

    return Number(datos.exp) * 1000
  } catch {
    return 0
  }
}

export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [token, setToken] = useState(null)

  const cerrarSesion = useCallback(() => {
    setUsuario(null)
    setToken(null)
  }, [])

  const login = useCallback(async (credenciales) => {
    const datos = await iniciarSesion(credenciales)

    if (!datos.access_token || !datos.usuario) {
      throw new Error('Respuesta de autenticacion invalida.')
    }

    setToken(datos.access_token)
    setUsuario(datos.usuario)

    return datos.usuario
  }, [])

  const registro = useCallback(async (datos) => {
    return registrarUsuario(datos)
  }, [])

  const actualizarPerfil = useCallback(async () => {
    if (!token) {
      return null
    }

    const datos = await obtenerPerfil(token)

    const perfil = datos.usuario || datos

    setUsuario(perfil)

    return perfil
  }, [token])

  useEffect(() => {
    if (!token) {
      return
    }

    const expiracion = obtenerExpiracion(token)
    const tiempoRestante = expiracion - Date.now()

    const temporizador = window.setTimeout(
      cerrarSesion,
      Math.max(0, tiempoRestante)
    )

    return () => {
      window.clearTimeout(temporizador)
    }
  }, [token, cerrarSesion])

  useEffect(() => {
    const interceptorSolicitud =
      api.interceptors.request.use((config) => {
        const url = config.url || ''

        const esAutenticacionPublica =
          url === '/auth/login' ||
          url === '/auth/register'

        if (token && !esAutenticacionPublica) {
          config.headers.Authorization = `Bearer ${token}`
        }

        return config
      })

    const interceptorRespuesta =
      api.interceptors.response.use(
        (respuesta) => respuesta,
        (error) => {
          const url = error.config?.url || ''

          const esAutenticacionPublica =
            url === '/auth/login' ||
            url === '/auth/register'

          const autorizacion =
            error.config?.headers?.Authorization

          if (
            error.response?.status === 401 &&
            token &&
            autorizacion === `Bearer ${token}` &&
            !esAutenticacionPublica
          ) {
            cerrarSesion()
          }

          return Promise.reject(error)
        }
      )

    return () => {
      api.interceptors.request.eject(
        interceptorSolicitud
      )

      api.interceptors.response.eject(
        interceptorRespuesta
      )
    }
  }, [token, cerrarSesion])

  const valor = useMemo(() => ({
    usuario,
    token,
    autenticado: Boolean(usuario && token),
    rol: usuario?.rol || null,
    login,
    registro,
    cerrarSesion,
    actualizarPerfil,
  }), [
    usuario,
    token,
    login,
    registro,
    cerrarSesion,
    actualizarPerfil,
  ])

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  )
}
