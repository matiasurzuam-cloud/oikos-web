import { useState } from 'react'
import { WHATSAPP_NUMBER, whatsappUrl } from '@/lib/site'
import { Label, SectionTitle, inputStyle, onFieldFocus, onFieldBlur, WhatsAppIcon } from '@/components/ui'

// ─── Reservation Section ─────────────────────────────────────────────────────
export default function ReservationSection() {
  const [name, setName]     = useState('')
  const [phone, setPhone]   = useState('')
  const [date, setDate]     = useState('')
  const [time, setTime]     = useState('')
  const [guests, setGuests] = useState('2')
  const [notes, setNotes]   = useState('')
  const [sent, setSent]     = useState(false)

  const today = new Date().toISOString().slice(0, 10)
  const isValid = name.trim().length > 0 && phone.trim().length > 0 && date.length > 0 && time.length > 0 && Number(guests) > 0

  const sendWA = () => {
    if (!isValid) return
    const parsedDate = new Date(`${date}T00:00:00`)
    const dateLabel = isNaN(parsedDate.getTime())
      ? date
      : parsedDate.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const msg = `¡Hola OIKO'S! 📅 Quiero reservar una mesa\n\n*Nombre:* ${name}\n*Teléfono:* ${phone}\n*Fecha:* ${dateLabel}\n*Hora:* ${time}\n*Personas:* ${guests}${notes ? `\n*Notas:* ${notes}` : ''}\n\nQuedo atento/a a la confirmación, ¡gracias!`
    window.open(whatsappUrl(msg), '_blank')
    setSent(true)
  }

  const field = { ...inputStyle }

  return (
    <section id="reservas" className="dark-photo">
      <img src="/images/general-mesas.webp" alt="" loading="lazy" decoding="async" className="dark-photo__bg" />
      <div style={{ position:'relative', maxWidth:'1180px', margin:'0 auto', padding:'clamp(64px,9vw,120px) clamp(16px,4vw,32px)', display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap:'clamp(28px,5vw,64px)', alignItems:'center' }}>
      <div>
        <SectionTitle title="Reservar mesa">
          Completa tus datos y se abre WhatsApp con la reserva lista para enviar. Te confirmamos por ahí.
        </SectionTitle>
        <p style={{ fontSize:'17px', color:'rgba(255,255,255,0.88)', lineHeight:1.55, maxWidth:'34em' }}>
          Para cumpleaños o grupos de 8 personas o más, es mejor{' '}
          <a href={`tel:+${WHATSAPP_NUMBER}`} style={{ color:'#fff', fontWeight:700, textUnderlineOffset:'3px' }}>llamar al local</a>.
        </p>
      </div>

      <form onSubmit={e => { e.preventDefault(); sendWA() }} className="glass" style={{ padding:'clamp(20px,4vw,32px)', display:'grid', gap:'16px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))', gap:'14px' }}>
          <label><Label>Nombre</Label>
            <input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} style={field} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </label>
          <label><Label>Teléfono</Label>
            <input type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" value={phone} onChange={e=>setPhone(e.target.value)} style={field} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </label>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(110px, 1fr))', gap:'14px' }}>
          <label><Label>Fecha</Label>
            <input type="date" min={today} value={date} onChange={e=>setDate(e.target.value)} style={field} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </label>
          <label><Label>Hora</Label>
            <input type="time" value={time} onChange={e=>setTime(e.target.value)} style={field} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </label>
          <label><Label>Personas</Label>
            <input type="number" min="1" max="40" value={guests} onChange={e=>setGuests(e.target.value)} style={field} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </label>
        </div>
        <label><Label>Notas (opcional)</Label>
          <textarea placeholder="Cumpleaños, silla para bebé, alergias…" value={notes} onChange={e=>setNotes(e.target.value)} rows={3} style={{ ...field, resize:'vertical' }} onFocus={onFieldFocus} onBlur={onFieldBlur} />
        </label>
        <button type="submit" disabled={!isValid} className="btn btn-primary magnetic" style={{ width:'100%', padding:'15px' }}>
          <WhatsAppIcon /> Reservar por WhatsApp
        </button>
        {sent && <p role="status" style={{ fontSize:'15px', color:'#fff' }}>Se abrió WhatsApp con tu reserva. Envía el mensaje para que la confirmemos.</p>}
      </form>
      </div>
    </section>
  )
}
