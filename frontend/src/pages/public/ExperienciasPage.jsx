import { useEffect, useState } from 'react'
import { Search, Compass } from 'lucide-react'

import Navbar from '../../components/navigation/Navbar'
import Footer from '../../components/navigation/Footer'
import ExperienciaCard from '../../components/turismo/ExperienciaCard'

import {
  obtenerExperiencias,
} from '../../services/experiencias.service'

const categorias = [
  'Todas',
  'Religioso',
  'Cultural',
  'Artesanal',
  'Naturaleza',
  'Aventura',
  'Historica',
  'Gastronomia',
  'Turismo comunitario',
]

export default function ExperienciasPage() {
  const [experiencias, setExperiencias] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todas')
  const [pagina, setPagina] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    const temporizador = window.setTimeout(async () => {
      setCargando(true)
      setError('')

      try {
        const filtros = {
          pagina,
          limite: 12,
        }

        if (busqueda.trim()) {
          filtros.buscar = busqueda.trim()
        }

        if (categoria !== 'Todas') {
          filtros.categoria = categoria
        }

        const datos = await obtenerExperiencias(filtros)

        if (!activo) return

        setExperiencias(datos.experiencias || [])
        setTotal(datos.total || 0)
        setTotalPaginas(datos.total_paginas || 1)

      } catch {
        if (activo) {
          setError('No se pudieron cargar las experiencias.')
        }
      } finally {
        if (activo) setCargando(false)
      }
    }, 250)

    return () => {
      activo = false
      window.clearTimeout(temporizador)
    }
  }, [busqueda, categoria, pagina])

  return (
    <div className="min-h-screen bg-rutas-crema">

      <Navbar />

      <header className="bg-rutas-verde px-6 py-16 text-center text-white">

        <Compass
          size={50}
          className="mx-auto mb-5 text-rutas-dorado"
        />

        <h1 className="text-4xl font-bold md:text-5xl">
          Experiencias turisticas
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-gray-200">
          Descubre nuestras tradiciones, cultura,
          gastronomia y naturaleza junto a las comunidades.
        </p>

      </header>

      <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-12">

        <div className="mx-auto flex max-w-2xl items-center gap-3 rounded-xl bg-white px-5 py-4 shadow-sm">

          <Search size={22} className="text-rutas-verde" />

          <input
            type="search"
            aria-label="Buscar experiencias"
            value={busqueda}
            onChange={(evento) => {
              setBusqueda(evento.target.value)
              setPagina(1)
            }}
            placeholder="Busca una experiencia..."
            maxLength={150}
            className="w-full outline-none"
          />

        </div>

        <div className="my-8 flex flex-wrap justify-center gap-3">

          {categorias.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={categoria === item}
              onClick={() => {
                setCategoria(item)
                setPagina(1)
              }}
              className={`rounded-full px-5 py-2 text-sm font-semibold ${
                categoria === item
                  ? 'bg-rutas-verde text-white'
                  : 'bg-white text-rutas-verde'
              }`}
            >
              {item}
            </button>
          ))}

        </div>

        {cargando ? (
          <p className="py-12 text-center">
            Cargando experiencias...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-xl bg-red-100 p-5 text-red-800">
            {error}
          </p>
        ) : (
          <>

            <p className="mb-6 text-gray-600">
              {total} experiencias encontradas
            </p>

            {experiencias.length === 0 ? (
              <p className="rounded-xl bg-white p-10 text-center">
                No se encontraron experiencias.
              </p>
            ) : (
              <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">

                {experiencias.map((experiencia) => (
                  <ExperienciaCard
                    key={experiencia.id_experiencia}
                    experiencia={experiencia}
                  />
                ))}

              </div>
            )}

            {totalPaginas > 1 && (
              <div className="mt-10 flex items-center justify-center gap-5">

                <button
                  type="button"
                  disabled={pagina <= 1}
                  onClick={() => setPagina(pagina - 1)}
                  className="rounded-lg bg-rutas-verde px-5 py-3 text-white disabled:opacity-40"
                >
                  Anterior
                </button>

                <span>
                  {pagina} de {totalPaginas}
                </span>

                <button
                  type="button"
                  disabled={pagina >= totalPaginas}
                  onClick={() => setPagina(pagina + 1)}
                  className="rounded-lg bg-rutas-verde px-5 py-3 text-white disabled:opacity-40"
                >
                  Siguiente
                </button>

              </div>
            )}

          </>
        )}

      </main>

      <Footer />

    </div>
  )
}
