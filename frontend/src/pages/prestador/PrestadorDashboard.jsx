import PanelUsuario from '../../components/dashboard/PanelUsuario'

const modulos = [
  {
    titulo: 'Mis experiencias',
    descripcion: 'Registra y administra tus servicios turisticos.',
    ruta: '/prestador/experiencias',
  },
  {
    titulo: 'Disponibilidad',
    descripcion: 'Gestiona fechas, horarios y cupos.',
  },
  {
    titulo: 'Reservas recibidas',
    descripcion: 'Confirma o rechaza solicitudes de reserva.',
  },
  {
    titulo: 'Mi emprendimiento',
    descripcion: 'Consulta la informacion de tu negocio.',
  },
  {
    titulo: 'Estadisticas',
    descripcion: 'Consulta el rendimiento de tus experiencias.',
  },
]

export default function PrestadorDashboard() {
  return (
    <PanelUsuario
      titulo="Panel del prestador"
      descripcion="Administra tus experiencias y servicios turisticos."
      modulos={modulos}
    />
  )
}
