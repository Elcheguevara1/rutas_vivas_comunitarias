import PanelUsuario from '../../components/dashboard/PanelUsuario'

const modulos = [
  {
    titulo: 'Mis experiencias',
    descripcion:
      'Registra y administra tus servicios turísticos.',
    ruta: '/prestador/experiencias',
  },
  {
    titulo: 'Disponibilidad',
    descripcion:
      'Gestiona fechas, horarios y cupos de tus experiencias.',
    ruta: '/prestador/disponibilidad',
  },
  {
    titulo: 'Reservas recibidas',
    descripcion:
      'Consulta, confirma, rechaza y completa las reservas.',
    ruta: '/prestador/reservas',
  },
  {
    titulo: 'Mi emprendimiento',
    descripcion:
      'Consulta y actualiza la información de tu negocio.',
    ruta: '/prestador/emprendimiento',
  },
  {
    titulo: 'Estadísticas',
    descripcion:
      'Consulta indicadores, reservas, ocupación y rendimiento de tus experiencias.',
    ruta: '/prestador/estadisticas',
  },
]

export default function PrestadorDashboard() {
  return (
    <PanelUsuario
      titulo="Panel del prestador"
      descripcion="Administra tus experiencias y servicios turísticos."
      modulos={modulos}
    />
  )
}
