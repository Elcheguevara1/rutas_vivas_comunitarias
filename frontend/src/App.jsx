import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import AuthProvider from './context/AuthProvider'
import useAuth from './hooks/useAuth'
import ProtectedRoute from './routes/ProtectedRoute'
import PublicRoute from './routes/PublicRoute'

import InicioPage from './pages/public/InicioPage'

// PAGINAS PUBLICAS

const RutaDetallePage = lazy(
  () => import('./pages/public/RutaDetallePage')
)

const DiagnosticoPage = lazy(
  () => import('./pages/system/DiagnosticoPage')
)

const ExperienciasPage = lazy(
  () => import('./pages/public/ExperienciasPage')
)

const ExperienciaDetallePage = lazy(
  () => import('./pages/public/ExperienciaDetallePage')
)

// AUTENTICACION

const LoginPage = lazy(
  () => import('./pages/auth/LoginPage')
)

const RegistroPage = lazy(
  () => import('./pages/auth/RegistroPage')
)

// MODULO DEL TURISTA

const TuristaDashboard = lazy(
  () => import('./pages/turista/TuristaDashboard')
)

const MisReservasPage = lazy(
  () => import('./pages/turista/MisReservasPage')
)

const SolicitudPrestadorPage = lazy(
  () => import('./pages/turista/SolicitudPrestadorPage')
)

// MODULO DEL PRESTADOR

const PrestadorDashboard = lazy(
  () => import('./pages/prestador/PrestadorDashboard')
)

const MisExperienciasPage = lazy(
  () => import('./pages/prestador/MisExperienciasPage')
)

const CrearExperienciaPage = lazy(
  () => import('./pages/prestador/CrearExperienciaPage')
)

const EditarExperienciaPage = lazy(
  () => import('./pages/prestador/EditarExperienciaPage')
)

const GestionDisponibilidadPage = lazy(
  () => import('./pages/prestador/GestionDisponibilidadPage')
)

const ReservasRecibidasPage = lazy(
  () => import('./pages/prestador/ReservasRecibidasPage')
)

const MiEmprendimientoPage = lazy(
  () => import('./pages/prestador/MiEmprendimientoPage')
)

const EstadisticasPrestadorPage = lazy(
  () => import('./pages/prestador/EstadisticasPrestadorPage')
)

// MODULO DEL ADMINISTRADOR

const AdminDashboard = lazy(
  () => import('./pages/admin/AdminDashboard')
)

const GestionPrestadoresPage = lazy(
  () => import('./pages/admin/GestionPrestadoresPage')
)

const GestionUsuariosPage = lazy(
  () => import('./pages/admin/GestionUsuariosPage')
)

// REDIRECCION SEGUN EL ROL

function RedireccionPanel() {
  const { autenticado, rol } = useAuth()

  if (!autenticado) {
    return <Navigate to="/login" replace />
  }

  const destinos = {
    visitante: '/turista',
    prestador: '/prestador',
    administrador: '/admin',
  }

  return (
    <Navigate to={destinos[rol] || '/'} replace />
  )
}

// COMPONENTE PRINCIPAL

export default function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-rutas-crema">
              <p className="font-semibold text-rutas-verde">
                Cargando Rutas Vivas Comunitarias...
              </p>
            </div>
          }
        >

          <Routes>

            {/* RUTAS PUBLICAS */}

            <Route
              path="/"
              element={<InicioPage />}
            />

            <Route
              path="/rutas/:id"
              element={<RutaDetallePage />}
            />

            <Route
              path="/experiencias"
              element={<ExperienciasPage />}
            />

            <Route
              path="/experiencias/:id"
              element={<ExperienciaDetallePage />}
            />

            <Route
              path="/diagnostico"
              element={<DiagnosticoPage />}
            />

            {/* AUTENTICACION */}

            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />

            <Route
              path="/registro"
              element={
                <PublicRoute>
                  <RegistroPage />
                </PublicRoute>
              }
            />

            {/* REDIRECCION DEL PANEL */}

            <Route
              path="/mi-panel"
              element={<RedireccionPanel />}
            />

            {/* RUTAS DEL TURISTA */}

            <Route
              path="/turista"
              element={
                <ProtectedRoute roles={['visitante']}>
                  <TuristaDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/turista/reservas"
              element={
                <ProtectedRoute roles={['visitante']}>
                  <MisReservasPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/turista/solicitud-prestador"
              element={
                <ProtectedRoute roles={['visitante']}>
                  <SolicitudPrestadorPage />
                </ProtectedRoute>
              }
            />

            {/* RUTAS DEL PRESTADOR */}

            <Route
              path="/prestador"
              element={
                <ProtectedRoute roles={['prestador']}>
                  <PrestadorDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/prestador/experiencias"
              element={
                <ProtectedRoute roles={['prestador']}>
                  <MisExperienciasPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/prestador/experiencias/nueva"
              element={
                <ProtectedRoute roles={['prestador']}>
                  <CrearExperienciaPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/prestador/experiencias/:id/editar"
              element={
                <ProtectedRoute roles={['prestador']}>
                  <EditarExperienciaPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/prestador/disponibilidad"
              element={
                <ProtectedRoute roles={['prestador']}>
                  <GestionDisponibilidadPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/prestador/reservas"
              element={
                <ProtectedRoute roles={['prestador']}>
                  <ReservasRecibidasPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/prestador/emprendimiento"
              element={
                <ProtectedRoute roles={['prestador']}>
                  <MiEmprendimientoPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/prestador/estadisticas"
              element={
                <ProtectedRoute roles={['prestador']}>
                  <EstadisticasPrestadorPage />
                </ProtectedRoute>
              }
            />

            {/* RUTAS DEL ADMINISTRADOR */}

            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['administrador']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/usuarios"
              element={
                <ProtectedRoute roles={['administrador']}>
                  <GestionUsuariosPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/prestadores"
              element={
                <ProtectedRoute roles={['administrador']}>
                  <GestionPrestadoresPage />
                </ProtectedRoute>
              }
            />

            {/* RUTA NO ENCONTRADA */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </Suspense>

      </AuthProvider>

    </BrowserRouter>
  )
}