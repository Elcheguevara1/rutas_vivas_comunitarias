export function formatearPrecio(valor) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 2,
  }).format(Number(valor))
}

export function formatearFecha(fecha) {
  if (!fecha) return 'Sin fecha'

  const valor = new Date(`${fecha.slice(0, 10)}T12:00:00-05:00`)

  if (Number.isNaN(valor.getTime())) {
    return 'Fecha no disponible'
  }

  return new Intl.DateTimeFormat('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Lima',
  }).format(valor)
}

export function formatearDuracion(minutos) {
  const total = Number(minutos)
  const horas = Math.floor(total / 60)
  const restantes = total % 60

  if (horas === 0) return `${restantes} min`
  if (restantes === 0) return `${horas} h`

  return `${horas} h ${restantes} min`
}

export function obtenerImagenExperiencia(experiencia) {
  return experiencia.imagen_url ||
    `/images/experiencias/experiencia-${experiencia.id_experiencia}.jpg`
}
