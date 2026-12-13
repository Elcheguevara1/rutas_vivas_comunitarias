export const imagenesRutas = {
  '1': '/images/rutas/huamanga.jpg',
  '2': '/images/rutas/wari-quinua.jpg',
  '3': '/images/rutas/millpu.jpg',
  '4': '/images/rutas/pampa-ayacucho.jpg',
  '5': '/images/rutas/santa-ana.jpg',
}

export function obtenerImagenRuta(ruta) {
  return ruta.imagen_url ||
    imagenesRutas[String(ruta.id_ruta)] ||
    '/images/branding/placeholder.svg'
}
