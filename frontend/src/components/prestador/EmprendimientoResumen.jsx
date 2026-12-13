
import {
  Store,
  User,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react'

export default function EmprendimientoResumen({
  prestador,
}) {
  if (!prestador) return null

  return (
    <section className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">

      <div className="flex flex-wrap items-center gap-5">

        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-rutas-crema">

          {prestador.imagen_url ? (
            <img
              src={prestador.imagen_url}
              alt={prestador.nombre_comercial}
              className="h-full w-full object-cover"
              onError={(evento) => {
                evento.currentTarget.src =
                  '/images/branding/placeholder.svg'
              }}
            />
          ) : (
            <Store
              size={42}
              className="text-rutas-verde"
            />
          )}

        </div>

        <div className="flex-1">

          <h2 className="text-2xl font-bold text-rutas-verde">
            {prestador.nombre_comercial}
          </h2>

          <p className="mt-1 text-gray-600">
            {prestador.categoria}
          </p>

          <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
            <ShieldCheck size={16} />
            {prestador.estado}
          </span>

        </div>

      </div>

      <div className="grid gap-4 border-t pt-5 sm:grid-cols-2">

        <div className="flex items-center gap-3">

          <User
            size={22}
            className="text-rutas-terracota"
          />

          <div>
            <p className="text-xs text-gray-500">
              Propietario
            </p>

            <p className="font-semibold">
              {prestador.nombres} {prestador.apellidos}
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <Mail
            size={22}
            className="text-rutas-terracota"
          />

          <div className="min-w-0">
            <p className="text-xs text-gray-500">
              Correo electronico
            </p>

            <p className="break-all font-semibold">
              {prestador.correo}
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <MapPin
            size={22}
            className="text-rutas-terracota"
          />

          <div>
            <p className="text-xs text-gray-500">
              Direccion comercial
            </p>

            <p className="font-semibold">
              {prestador.direccion || 'Sin registrar'}
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <Phone
            size={22}
            className="text-rutas-terracota"
          />

          <div>
            <p className="text-xs text-gray-500">
              Telefono de contacto
            </p>

            <p className="font-semibold">
              {prestador.telefono_contacto || 'Sin registrar'}
            </p>
          </div>

        </div>

      </div>

    </section>
  )
}
