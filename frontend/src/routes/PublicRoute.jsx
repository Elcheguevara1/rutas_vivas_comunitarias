import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

export default function PublicRoute({ children }) {
  const { autenticado } = useAuth()

  if (autenticado) {
    return <Navigate to="/mi-panel" replace />
  }

  return children
}
