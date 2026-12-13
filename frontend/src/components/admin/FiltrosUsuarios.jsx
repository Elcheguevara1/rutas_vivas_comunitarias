import {
  Search,
  Filter,
  RotateCcw,
} from 'lucide-react'

export default function FiltrosUsuarios({
  filtros,
  onChange,
}) {
  function actualizar(campo, valor) {
    onChange({
      ...filtros,
      [campo]: valor,
    })
  }

  function limpiar() {
    onChange({
      buscar: '',
      rol: '',
      estado: '',
    })
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

      <div className="mb-5 flex items-center gap-2 text-[#235743]">
        <Filter size={20} />

        <h2 className="font-bold">
          Buscar y filtrar usuarios
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

        <div>
          <label
            htmlFor="buscar-usuario"
            className="mb-2 block text-sm font-medium text-gray-600"
          >
            Buscar usuario
          </label>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3.5 text-gray-400"
            />

            <input
              id="buscar-usuario"
              type="search"
              maxLength={150}
              value={filtros.buscar}
              onChange={(e) =>
                actualizar('buscar', e.target.value)
              }
              placeholder="Nombre o correo"
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-[#235743]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="rol-usuario"
            className="mb-2 block text-sm font-medium text-gray-600"
          >
            Rol
          </label>

          <select
            id="rol-usuario"
            value={filtros.rol}
            onChange={(e) =>
              actualizar('rol', e.target.value)
            }
            className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#235743]"
          >
            <option value="">Todos los roles</option>
            <option value="visitante">Visitantes</option>
            <option value="prestador">Prestadores</option>
            <option value="administrador">
              Administradores
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="estado-usuario"
            className="mb-2 block text-sm font-medium text-gray-600"
          >
            Estado
          </label>

          <select
            id="estado-usuario"
            value={filtros.estado}
            onChange={(e) =>
              actualizar('estado', e.target.value)
            }
            className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#235743]"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={limpiar}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-200"
          >
            <RotateCcw size={18} />
            Limpiar filtros
          </button>
        </div>

      </div>
    </section>
  )
}