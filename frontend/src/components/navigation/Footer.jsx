import { Mountain, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-rutas-verde-oscuro text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">

        <div>
          <div className="flex items-center gap-3">
            <Mountain size={40} className="text-rutas-dorado" />
            <h2 className="text-xl font-bold">
              Rutas Vivas Comunitarias
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-gray-300">
            Plataforma de turismo comunitario orientada
            a promover la cultura, naturaleza y
            emprendimientos locales de Ayacucho.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-rutas-dorado">
            Explora
          </h3>

          <div className="space-y-3 text-sm text-gray-300">
            <a className="block hover:text-white" href="/#rutas">
              Rutas turisticas
            </a>
            <a className="block hover:text-white" href="/#experiencias">
              Experiencias
            </a>
            <a className="block hover:text-white" href="/#prestadores">
              Prestadores locales
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-bold text-rutas-dorado">
            Nuestra ubicacion
          </h3>

          <div className="flex items-center gap-2 text-sm">
            <MapPin size={20} />
            Ayacucho, Peru
          </div>

          <p className="mt-4 text-sm text-gray-300">
            Descubre, conecta y vive nuestra cultura.
          </p>
        </div>

      </div>

      <div className="border-t border-white/15 px-5 py-5 text-center text-sm text-gray-300">
        2026 Rutas Vivas Comunitarias.
        Proyecto academico de Ingenieria de Sistemas.
      </div>
    </footer>
  )
}
