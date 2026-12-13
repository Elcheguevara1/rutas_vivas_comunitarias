import PanelUsuario from '../../components/dashboard/PanelUsuario'

const modulos = [
  {
    titulo: 'Gestion de usuarios',
    descripcion: 'Administra los usuarios registrados y sus roles.',
  },
  {
    titulo: 'Gestion de prestadores',
    descripcion: 'Evalua, aprueba, rechaza y suspende emprendimientos turisticos.',
    ruta: '/admin/prestadores',
  },
  {
    titulo: 'Rutas turisticas',
    descripcion: 'Administra las rutas y los puntos de interes.',
  },
  {
    titulo: 'Experiencias turisticas',
    descripcion: 'Supervisa las experiencias de los prestadores.',
  },
  {
    titulo: 'Gestion de reservas',
    descripcion: 'Consulta las reservas realizadas en la plataforma.',
  },
  {
    titulo: 'Reportes y estadisticas',
    descripcion: 'Consulta los indicadores generales del sistema.',
  },
]

export default function AdminDashboard() {
  return (
    <PanelUsuario
      titulo="Panel administrativo"
      descripcion="Administra y supervisa Rutas Vivas Comunitarias."
      modulos={modulos}
    />
  )
}
