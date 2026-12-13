import {
  Navigate,
  useLocation,
} from 'react-router-dom'

import useAuth from '../hooks/useAuth'

export default function ProtectedRoute({
  children,
  roles = [],
}) {
  const { autenticado, rol } = useAuth()
  const ubicacion = useLocation()

  if (!autenticado) {
    return (
      <Navigate
        to="/login"
        state={{ desde: ubicacion.pathname }}
        replace
      />
    )
  }

  if (roles.length > 0 && !roles.includes(rol)) {
    return <Navigate to="/mi-panel" replace />
  }

  return children
}
