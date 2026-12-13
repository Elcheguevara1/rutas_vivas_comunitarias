import PanelUsuario from '../../components/dashboard/PanelUsuario'

const modulos = [
  {
    titulo: 'Explorar destinos',
    descripcion: 'Descubre las rutas turisticas de Ayacucho.',
    ruta: '/#rutas',
  },
  {
    titulo: 'Experiencias turisticas',
    descripcion: 'Explora y reserva experiencias de nuestros prestadores.',
    ruta: '/experiencias',
  },
  {
    titulo: 'Mis reservas',
    descripcion: 'Consulta el estado y administra tus reservas.',
    ruta: '/turista/reservas',
  },
  {
    titulo: 'Mi perfil',
    descripcion: 'Administra tu informacion personal.',
  },
  {
    titulo: 'Convertirme en prestador',
    descripcion: 'Registra tu emprendimiento turistico.',
    ruta: '/turista/solicitud-prestador',
  },
]

export default function TuristaDashboard() {
  return (
    <PanelUsuario
      titulo="Panel del turista"
      descripcion="Organiza tus proximas aventuras en Ayacucho."
      modulos={modulos}
    />
  )
}
