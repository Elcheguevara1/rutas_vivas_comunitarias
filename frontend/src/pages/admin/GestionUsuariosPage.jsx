import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Store,
  User,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  SearchX,
} from 'lucide-react'

import AdminLayout from '../../layouts/AdminLayout'

import useAuth from '../../hooks/useAuth'

import IndicadorEstadistico from '../../components/estadisticas/IndicadorEstadistico'

import FiltrosUsuarios from '../../components/admin/FiltrosUsuarios'

import UsuarioGestionCard from '../../components/admin/UsuarioGestionCard'

import UsuarioDetalle from '../../components/admin/UsuarioDetalle'

import {
  obtenerUsuariosAdmin,
  obtenerUsuarioAdmin,
  actualizarEstadoUsuario,
} from '../../services/usuarios-admin.service'

import {
  obtenerMensajeError,
} from '../../services/auth.service'

export default function GestionUsuariosPage() {
  const { token } = useAuth()

  const [filtros, setFiltros] = useState({
    buscar: '',
    rol: '',
    estado: '',
  })

  const [pagina, setPagina] = useState(1)
  const [revision, setRevision] = useState(0)
  const [datos, setDatos] = useState(null)
  const [detalle, setDetalle] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [cargandoDetalle, setCargandoDetalle] = useState(false)
  const [procesando, setProcesando] = useState(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const solicitudDetalle = useRef(0)
  const referenciaDetalle = useRef(null)
  const bloqueoEstado = useRef(false)

  useEffect(() => {
    let vigente = true

    const temporizador = setTimeout(async () => {
      if (!vigente) return

      setCargando(true)
      setError('')

      try {
        const parametros = {
          pagina,
          limite: 12,
        }

        if (filtros.buscar.trim()) {
          parametros.buscar = filtros.buscar.trim()
        }

        if (filtros.rol) {
          parametros.rol = filtros.rol
        }

        if (filtros.estado) {
          parametros.estado = filtros.estado
        }

        const respuesta = await obtenerUsuariosAdmin(
          token,
          parametros
        )

        if (vigente) {
          setDatos(respuesta)
        }
      } catch (err) {
        if (vigente) {
          setError(obtenerMensajeError(err))
          setDatos(null)
        }
      } finally {
        if (vigente) {
          setCargando(false)
        }
      }
    }, 250)

    return () => {
      vigente = false
      clearTimeout(temporizador)
    }
  }, [token, filtros, pagina, revision])

  useEffect(() => {
    if (detalle && referenciaDetalle.current) {
      referenciaDetalle.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }, [detalle])

  function cambiarFiltros(nuevosFiltros) {
    setCargando(true)
    setPagina(1)
    setFiltros(nuevosFiltros)
    setMensaje('')
  }

  function actualizar() {
    setCargando(true)
    setRevision((valor) => valor + 1)
  }

  function cerrarDetalle() {
    solicitudDetalle.current += 1
    setDetalle(null)
    setCargandoDetalle(false)
  }

  async function verDetalle(id) {
    const solicitud = ++solicitudDetalle.current

    setCargandoDetalle(true)
    setError('')

    try {
      const respuesta = await obtenerUsuarioAdmin(
        id,
        token
      )

      if (solicitud === solicitudDetalle.current) {
        setDetalle(respuesta.usuario)
      }
    } catch (err) {
      if (solicitud === solicitudDetalle.current) {
        setError(obtenerMensajeError(err))
      }
    } finally {
      if (solicitud === solicitudDetalle.current) {
        setCargandoDetalle(false)
      }
    }
  }

  async function cambiarEstado(usuario) {
    if (
      usuario.rol === 'administrador' ||
      bloqueoEstado.current
    ) {
      return
    }

    const nuevoEstado = !usuario.activo

    const accion = nuevoEstado
      ? 'activar'
      : 'desactivar'

    const advertencia = nuevoEstado
      ? ''
      : '\nLa cuenta perdera acceso a las funciones protegidas.'

    const confirmado = window.confirm(
      `Desea ${accion} la cuenta de ${usuario.nombres} ${usuario.apellidos}?${advertencia}`
    )

    if (!confirmado) return

    bloqueoEstado.current = true

    setProcesando(usuario.id_usuario)
    setError('')
    setMensaje('')

    try {
      const respuesta = await actualizarEstadoUsuario(
        usuario.id_usuario,
        nuevoEstado,
        token
      )

      setMensaje(respuesta.mensaje)

      cerrarDetalle()
      setPagina(1)
      actualizar()
    } catch (err) {
      setError(obtenerMensajeError(err))
    } finally {
      bloqueoEstado.current = false
      setProcesando(null)
    }
  }

  const i = datos?.indicadores

  const indicadores = i ? [
    {
      titulo: 'Usuarios registrados',
      valor: i.usuarios_totales,
      descripcion: 'Total de cuentas',
      icono: Users,
      variante: 'verde',
    },
    {
      titulo: 'Usuarios activos',
      valor: i.usuarios_activos,
      descripcion: 'Cuentas habilitadas',
      icono: UserCheck,
      variante: 'verde',
    },
    {
      titulo: 'Usuarios inactivos',
      valor: i.usuarios_inactivos,
      descripcion: 'Cuentas deshabilitadas',
      icono: UserX,
      variante: 'rojo',
    },
    {
      titulo: 'Administradores',
      valor: i.usuarios_administradores,
      descripcion: 'Cuentas protegidas',
      icono: ShieldCheck,
      variante: 'azul',
    },
    {
      titulo: 'Visitantes',
      valor: i.usuarios_visitantes,
      descripcion: 'Usuarios con rol visitante',
      icono: User,
      variante: 'dorado',
    },
    {
      titulo: 'Prestadores',
      valor: i.usuarios_prestadores,
      descripcion: 'Usuarios con rol prestador',
      icono: Store,
      variante: 'terracota',
    },
  ] : []

  return (
    <AdminLayout titulo="Gestion de usuarios">

      <div className="space-y-6">

        <section className="rounded-2xl bg-[#235743] p-6 text-white">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <Users
                size={32}
                className="mb-3 text-[#E7B65D]"
              />

              <h1 className="text-2xl font-bold">
                Gestion de usuarios
              </h1>

              <p className="mt-2 text-sm text-white/80">
                Consulta y administra las cuentas
                registradas en Rutas Vivas Comunitarias.
              </p>
            </div>

            <button
              type="button"
              onClick={actualizar}
              disabled={cargando || procesando !== null}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={cargando ? 'animate-spin' : ''}
              />

              Actualizar
            </button>

          </div>

        </section>

        {i && (
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {indicadores.map((item) => (
              <IndicadorEstadistico
                key={item.titulo}
                {...item}
              />
            ))}

          </section>
        )}

        <FiltrosUsuarios
          filtros={filtros}
          onChange={cambiarFiltros}
        />

        {mensaje && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800"
          >
            <CheckCircle size={22} />

            {mensaje}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle
              size={22}
              className="shrink-0"
            />

            {error}
          </div>
        )}

        {cargandoDetalle && (
          <div
            role="status"
            className="rounded-xl bg-white p-5 text-center text-sm text-gray-500"
          >
            Consultando detalle del usuario...
          </div>
        )}

        {detalle && (
          <div
            ref={referenciaDetalle}
            className="scroll-mt-24"
          >
            <UsuarioDetalle
              usuario={detalle}
              onCerrar={cerrarDetalle}
            />
          </div>
        )}

        {cargando ? (
          <div
            role="status"
            className="rounded-2xl bg-white p-12 text-center"
          >
            <RefreshCw
              size={36}
              className="mx-auto mb-4 animate-spin text-[#235743]"
            />

            <p className="font-semibold text-[#235743]">
              Consultando usuarios...
            </p>
          </div>
        ) : datos && (
          <section>

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

              <h2 className="text-lg font-bold text-[#235743]">
                Usuarios registrados
              </h2>

              <p className="text-sm text-gray-500">
                {datos.total} resultados encontrados
              </p>

            </div>

            {datos.usuarios.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center">

                <SearchX
                  size={44}
                  className="mx-auto mb-4 text-gray-400"
                />

                <h3 className="font-bold text-gray-700">
                  No se encontraron usuarios
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Modifica los filtros de busqueda.
                </p>

              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">

                {datos.usuarios.map((usuario) => (
                  <UsuarioGestionCard
                    key={usuario.id_usuario}
                    usuario={usuario}
                    onVerDetalle={verDetalle}
                    onCambiarEstado={cambiarEstado}
                    procesando={procesando !== null}
                  />
                ))}

              </div>
            )}

            {datos.total_paginas > 1 && (
              <div className="mt-6 flex items-center justify-center gap-4">

                <button
                  type="button"
                  disabled={pagina <= 1}
                  onClick={() => {
                    setCargando(true)
                    setPagina((valor) => valor - 1)
                  }}
                  className="rounded-xl border border-gray-200 bg-white p-3 disabled:opacity-40"
                  aria-label="Pagina anterior"
                >
                  <ChevronLeft size={20} />
                </button>

                <span className="text-sm font-medium text-gray-600">
                  Pagina {pagina} de {datos.total_paginas}
                </span>

                <button
                  type="button"
                  disabled={pagina >= datos.total_paginas}
                  onClick={() => {
                    setCargando(true)
                    setPagina((valor) => valor + 1)
                  }}
                  className="rounded-xl border border-gray-200 bg-white p-3 disabled:opacity-40"
                  aria-label="Pagina siguiente"
                >
                  <ChevronRight size={20} />
                </button>

              </div>
            )}

          </section>
        )}

        <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">

          <div className="flex items-center gap-2 font-semibold text-amber-800">
            <ShieldCheck size={20} />
            Politicas de seguridad
          </div>

          <p className="mt-2 text-xs leading-relaxed text-amber-800">
            Las cuentas administrativas estan protegidas.
            Desactivar una cuenta bloquea su acceso,
            pero conserva sus registros historicos.
            Los roles de prestadores se gestionan
            mediante la aprobacion de emprendimientos.
          </p>

        </section>

      </div>

    </AdminLayout>
  )
}