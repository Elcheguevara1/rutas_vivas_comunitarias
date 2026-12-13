import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Circle,
  CircleMarker,
  useMap,
} from 'react-leaflet'

import L from 'leaflet'
import {
  LocateFixed,
  Maximize,
  MapPin,
  Navigation,
} from 'lucide-react'

import 'leaflet/dist/leaflet.css'

function crearIcono(numero) {
  return L.divIcon({
    className: '',
    html: `
      <div style="
        background:#235743;
        color:white;
        width:34px;
        height:34px;
        border:3px solid white;
        border-radius:50%;
        display:flex;
        align-items:center;
        justify-content:center;
        font-weight:bold;
        font-size:14px;
        box-shadow:0 2px 6px #0005;
      ">
        ${Number(numero) || 0}
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  })
}

function AjustarMapa({ posiciones, ubicacion, modo }) {
  const mapa = useMap()

  useEffect(() => {
    if (modo === 'ubicacion' && ubicacion) {
      mapa.flyTo(
        [ubicacion.latitud, ubicacion.longitud],
        16
      )
      return
    }

    if (posiciones.length > 0) {
      mapa.fitBounds(posiciones, {
        padding: [40, 40],
        maxZoom: 17,
      })
    }
  }, [mapa, posiciones, ubicacion, modo])

  return null
}

function obtenerCoordenadas(trazado) {
  if (
    trazado?.type !== 'LineString' ||
    !Array.isArray(trazado.coordinates)
  ) {
    return []
  }

  return trazado.coordinates
    .filter((coordenada) =>
      Array.isArray(coordenada) &&
      Number.isFinite(coordenada[0]) &&
      Number.isFinite(coordenada[1]) &&
      Math.abs(coordenada[0]) <= 180 &&
      Math.abs(coordenada[1]) <= 90
    )
    .map(([longitud, latitud]) => [
      latitud,
      longitud,
    ])
}

export default function MapaRuta({ ruta, puntos = [] }) {
  const [ubicacion, setUbicacion] = useState(null)
  const [localizando, setLocalizando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [modo, setModo] = useState('ruta')

  const coordenadas = obtenerCoordenadas(ruta?.trazado)

  const puntosValidos = puntos.filter((punto) =>
    punto.latitud !== null &&
    punto.longitud !== null &&
    punto.latitud !== undefined &&
    punto.longitud !== undefined &&
    Number.isFinite(Number(punto.latitud)) &&
    Number.isFinite(Number(punto.longitud)) &&
    Math.abs(Number(punto.latitud)) <= 90 &&
    Math.abs(Number(punto.longitud)) <= 180
  )

  const posiciones = [
    ...coordenadas,
    ...puntosValidos.map((punto) => [
      Number(punto.latitud),
      Number(punto.longitud),
    ]),
  ]

  const centro = posiciones[0] || [-13.1602, -74.2254]

  function obtenerUbicacion() {
    if (!navigator.geolocation) {
      setMensaje(
        'Tu navegador no admite geolocalizacion.'
      )
      return
    }

    setLocalizando(true)
    setMensaje('')

    navigator.geolocation.getCurrentPosition(
      (resultado) => {
        setUbicacion({
          latitud: resultado.coords.latitude,
          longitud: resultado.coords.longitude,
          precision: resultado.coords.accuracy,
        })

        setModo('ubicacion')
        setLocalizando(false)
        setMensaje('Ubicacion obtenida correctamente.')
      },
      (error) => {
        setLocalizando(false)

        const mensajes = {
          1: 'Permiso de ubicacion denegado.',
          2: 'No se pudo determinar tu ubicacion.',
          3: 'Tiempo de espera agotado.',
        }

        setMensaje(
          mensajes[error.code] ||
          'Error al obtener la ubicacion.'
        )
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    )
  }

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm">

      <div className="p-6">

        <h2 className="flex items-center gap-3 text-2xl font-bold text-rutas-verde">
          <MapPin size={27} />
          Mapa del recorrido turistico
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Explora los puntos de interes y el trazado
          geografico de esta ruta.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">

          <button
            type="button"
            onClick={obtenerUbicacion}
            disabled={localizando}
            className="flex items-center gap-2 rounded-xl bg-rutas-verde px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            <LocateFixed size={19} />

            {localizando
              ? 'Localizando...'
              : 'Mi ubicacion GPS'}
          </button>

          <button
            type="button"
            onClick={() => setModo('ruta')}
            className="flex items-center gap-2 rounded-xl border border-rutas-verde px-5 py-3 text-sm font-semibold text-rutas-verde"
          >
            <Maximize size={19} />
            Ver recorrido
          </button>

        </div>

        {mensaje && (
          <p role="status" className="mt-4 rounded-lg bg-rutas-crema p-3 text-sm text-rutas-verde">
            {mensaje}
          </p>
        )}

      </div>

      <div className="relative z-0">

        <MapContainer
          center={centro}
          zoom={15}
          scrollWheelZoom={false}
          style={{
            height: '440px',
            width: '100%',
          }}
        >

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <AjustarMapa
            posiciones={posiciones}
            ubicacion={ubicacion}
            modo={modo}
          />

          {coordenadas.length >= 2 && (
            <Polyline
              positions={coordenadas}
              pathOptions={{
                color: '#235743',
                weight: 5,
                opacity: 0.9,
                dashArray: '10 6',
              }}
            />
          )}

          {puntosValidos.map((punto) => (
            <Marker
              key={punto.id_punto}
              position={[
                Number(punto.latitud),
                Number(punto.longitud),
              ]}
              icon={crearIcono(punto.orden)}
            >
              <Popup>
                <strong>{punto.nombre}</strong>

                <p>{punto.descripcion}</p>

                <p>
                  Categoria: {punto.categoria}
                </p>
              </Popup>
            </Marker>
          ))}

          {ubicacion && (
            <>
              <Circle
                center={[
                  ubicacion.latitud,
                  ubicacion.longitud,
                ]}
                radius={ubicacion.precision}
                pathOptions={{
                  color: '#2563eb',
                  fillOpacity: 0.12,
                  weight: 1,
                }}
              />

              <CircleMarker
                center={[
                  ubicacion.latitud,
                  ubicacion.longitud,
                ]}
                radius={9}
                pathOptions={{
                  color: '#ffffff',
                  weight: 3,
                  fillColor: '#2563eb',
                  fillOpacity: 1,
                }}
              >
                <Popup>
                  <strong>Tu ubicacion actual</strong>
                  <p>
                    Precision aproximada:
                    {' '}
                    {Math.round(ubicacion.precision)} m
                  </p>
                </Popup>
              </CircleMarker>
            </>
          )}

        </MapContainer>

      </div>

      <div className="space-y-4 p-6">

        <div className="flex items-center gap-2 text-sm font-semibold text-rutas-verde">
          <Navigation size={18} />
          Puntos del recorrido: {puntosValidos.length}
        </div>

        <div className="flex flex-wrap gap-5 text-sm">

          <span className="flex items-center gap-2">
            <span className="h-1 w-8 border-t-4 border-dashed border-rutas-verde" />
            Trazado referencial
          </span>

          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rutas-verde" />
            Punto de interes
          </span>

          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            Tu ubicacion
          </span>

        </div>

        <p className="rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
          El trazado es demostrativo y referencial.
          No constituye una ruta de navegacion verificada.
        </p>

      </div>

    </section>
  )
}
