import PanelUsuario from '../../components/dashboard/PanelUsuario'

const modulos = [
  {
    titulo: 'Usuarios',
    descripcion: 'Supervisa los usuarios de la plataforma.',
  },
  {
    titulo: 'Prestadores',
    descripcion: 'Evalua y valida los emprendimientos registrados.',
  },
  {
    titulo: 'Rutas turisticas',
    descripcion: 'Administra los destinos y puntos de interes.',
  },
  {
    titulo: 'Experiencias',
    descripcion: 'Supervisa la oferta de servicios turisticos.',
  },
  {
    titulo: 'Reservas',
    descripcion: 'Consulta las reservas de la plataforma.',
  },
  {
    titulo: 'Reportes e indicadores',
    descripcion: 'Visualiza estadisticas de gestion.',
  },
]

export default function AdminDashboard() {
  return (
    <PanelUsuario
      titulo="Panel administrativo"
      descripcion="Supervisa la plataforma Rutas Vivas Comunitarias."
      modulos={modulos}
    />
  )
}
