// Datos del local en un solo lugar: contacto, redes, dirección y horarios.

// TODO: reemplazar por el número real del local (formato internacional sin "+", ej: 56912345678).
export const WHATSAPP_NUMBER = '56900000000'

// Dejar en '' las redes que no existan: el ícono no se muestra.
export const SOCIAL = {
  instagram: '',
  facebook: '',
}

export const ADDRESS = 'Membrillar 1214'
export const CITY = 'Molina, Maule, Chile'
export const MAPS_URL = 'https://maps.google.com/?q=Membrillar+1214+Molina+Chile'
export const MAPS_EMBED_URL = 'https://maps.google.com/maps?q=Membrillar+1214+Molina+Chile&output=embed'
export const WAZE_URL = 'https://waze.com/ul?q=Membrillar+1214+Molina+Chile'
export const GOOGLE_REVIEWS_URL = "https://www.google.com/maps/search/?api=1&query=OIKO'S+Membrillar+1214+Molina"

export const whatsappUrl = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`

export const fmt = (n: number) => '$' + n.toLocaleString('es-CL')

// Horario por día de la semana (0 = domingo), en minutos desde las 00:00.
// Un cierre mayor a 1440 significa que cierra pasada la medianoche.
const SCHEDULE: Record<number, [open: number, close: number]> = {
  0: [17 * 60, 23 * 60],
  1: [9 * 60, 23 * 60],
  2: [9 * 60, 23 * 60],
  3: [9 * 60, 24 * 60],
  4: [9 * 60, 24 * 60],
  5: [9 * 60, 25 * 60],
  6: [9 * 60, 25 * 60],
}

export const HORARIOS: [string, string][] = [
  ['Lunes y Martes', '09:00 – 23:00'],
  ['Miércoles y Jueves', '09:00 – 00:00'],
  ['Viernes y Sábado', '09:00 – 01:00 AM'],
  ['Domingo', '17:00 – 23:00'],
]

const hhmm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

export function getStatus(now = new Date()) {
  const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes()
  const [open, close] = SCHEDULE[d]
  const [, prevClose] = SCHEDULE[(d + 6) % 7]
  // Todavía abierto desde el turno de ayer (ej: sábado 00:30 tras el viernes)
  if (prevClose > 1440 && m < prevClose - 1440) return { open: true, next: `Cierra a las ${hhmm(prevClose)}` }
  if (m >= open && m < close) return { open: true, next: `Cierra a las ${hhmm(close)}` }
  if (m < open) return { open: false, next: `Abre a las ${hhmm(open)}` }
  return { open: false, next: `Abre mañana a las ${hhmm(SCHEDULE[(d + 1) % 7][0])}` }
}
