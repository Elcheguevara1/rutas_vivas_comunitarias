
import { useEffect } from 'react'

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from 'react-leaflet'

import L from 'leaflet'

import 'leaflet/dist/leaflet.css'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const iconoMarcador = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const centroAyacucho = [-13.1602, -74.2254]

function SeleccionarUbicacion({ onSeleccionar }) {
  useMapEvents({
    click(evento) {
      onSeleccionar(
        Number(evento.latlng.lat.toFixed(6)),
        Number(evento.latlng.lng.toFixed(6))
      )
    },
  })

  return null
}

function ActualizarCentro({ latitud, longitud }) {
  const mapa = useMap()

  useEffect(() => {
    if (
      Number.isFinite(latitud) &&
      Number.isFinite(longitud)
    ) {
      mapa.setView(
        [latitud, longitud],
        mapa.getZoom()
      )
    }
  }, [latitud, longitud, mapa])

  return null
}

export default function MapaEmprendimiento({
  latitud,
  longitud,
  onSeleccionar,
}) {
  const lat = Number(latitud)
  const lng = Number(longitud)

  const ubicacionValida =
    latitud !== '' &&
    longitud !== '' &&
    latitud != null &&
    longitud != null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180

  const posicion = ubicacionValida
    ? [lat, lng]
    : centroAyacucho

  return (
    <div className="space-y-3">

      <p className="text-sm text-gray-600">
        Haz clic sobre el mapa para seleccionar
        la ubicacion de tu emprendimiento.
      </p>

      <div className="relative z-0 overflow-hidden rounded-2xl border">

        <MapContainer
          center={posicion}
          zoom={15}
          scrollWheelZoom={false}
          style={{
            height: '350px',
            width: '100%',
          }}
        >

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <SeleccionarUbicacion
            onSeleccionar={onSeleccionar}
          />

          {ubicacionValida && (
            <>
              <Marker
                position={posicion}
                icon={iconoMarcador}
              >
                <Popup>
                  Ubicacion del emprendimiento
                </Popup>
              </Marker>

              <ActualizarCentro
                latitud={lat}
                longitud={lng}
              />
            </>
          )}

        </MapContainer>

      </div>

      <p className="text-xs text-gray-500">
        El mapa requiere conexion a Internet para
        cargar las imagenes cartograficas.
      </p>

    </div>
  )
}
