import { useState } from 'react'
import { C } from '@/theme'
import { WHATSAPP_NUMBER, whatsappUrl } from '@/lib/site'
import { Label, Divider, Reveal, SectionOrnament, SectionBackdrop, inputStyle, onFieldFocus, onFieldBlur, WhatsAppIcon } from '@/components/ui'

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

  return (
    <section id="reservas" style={{ position:'relative', padding:'80px 32px', background:C.surface, borderTop:`1px solid ${C.border}` }}>
      <SectionBackdrop blobPosition="top-right" />
      <div style={{ position:'relative', maxWidth:'1200px', margin:'0 auto' }}>
        <SectionOrnament />
        <div style={{ height:'40px' }} />
        <Reveal style={{ textAlign:'center', marginBottom:'56px' }}>
          <Label>Reserva tu Mesa</Label>
          <h2 className="serif" style={{ fontSize:'clamp(2rem,4vw,3.5rem)', fontWeight:900, letterSpacing:'-0.03em', color:C.text, marginBottom:'16px' }}>Aparta tu Lugar</h2>
          <p style={{ fontSize:'14px', color:C.muted, maxWidth:'480px', margin:'0 auto' }}>Completa tus datos y te confirmamos por WhatsApp en minutos.</p>
        </Reveal>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap:'16px', alignItems:'stretch' }}>

          {/* Form */}
          <div style={{ borderRadius:'24px', padding:'clamp(20px,5vw,36px)', background:C.bg, border:`1px solid ${C.border}` }}>
            <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(140px, 1fr))', gap:'14px' }}>
                <div>
                  <Label>Nombre</Label>
                  <input placeholder="Tu nombre" value={name} onChange={e=>setName(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
                </div>
                <div>
                  <Label>Teléfono</Label>
                  <input type="tel" placeholder="+56 9 1234 5678" value={phone} onChange={e=>setPhone(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(120px, 1fr))', gap:'14px' }}>
                <div>
                  <Label>Fecha</Label>
                  <input type="date" min={today} value={date} onChange={e=>setDate(e.target.value)} style={{ ...inputStyle, colorScheme:'dark' }} onFocus={onFieldFocus} onBlur={onFieldBlur} />
                </div>
                <div>
                  <Label>Hora</Label>
                  <input type="time" value={time} onChange={e=>setTime(e.target.value)} style={{ ...inputStyle, colorScheme:'dark' }} onFocus={onFieldFocus} onBlur={onFieldBlur} />
                </div>
                <div>
                  <Label>Personas</Label>
                  <input type="number" min="1" max="40" value={guests} onChange={e=>setGuests(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
                </div>
              </div>

              <div>
                <Label>Notas (opcional)</Label>
                <textarea placeholder="Ocasión especial, silla para bebé, alergias…" value={notes} onChange={e=>setNotes(e.target.value)} rows={3} style={{ ...inputStyle, resize:'none' }} onFocus={onFieldFocus} onBlur={onFieldBlur} />
              </div>

              <button onClick={sendWA} disabled={!isValid}
                style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'10px', padding:'14px', borderRadius:'14px', background:'#25D366', color:'white', fontWeight:700, fontSize:'14px', border:'none', cursor:'pointer', fontFamily:'inherit', opacity: isValid ? 1 : 0.35, transition:'opacity 0.2s' }}>
                <WhatsAppIcon />
                Reservar por WhatsApp
              </button>
              {sent && (
                <p style={{ fontSize:'12px', color:C.amber, textAlign:'center' }}>Se abrió WhatsApp con los datos de tu reserva — envía el mensaje para confirmarla.</p>
              )}
            </div>
          </div>

          {/* Why reserve */}
          <div style={{ borderRadius:'24px', padding:'clamp(20px,5vw,36px)', background:'linear-gradient(160deg, #1A140C 0%, #100D08 100%)', border:`1px solid ${C.border}`, display:'flex', flexDirection:'column', justifyContent:'space-between', gap:'32px' }}>
            <div>
              <div style={{ width:'44px', height:'44px', borderRadius:'12px', background:C.amberDim, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'20px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.amber} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <p className="serif" style={{ fontSize:'20px', fontWeight:700, color:C.text, marginBottom:'20px' }}>¿Por qué reservar?</p>
              <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
                {[
                  'Confirmación directa por WhatsApp',
                  'Tu mesa lista al llegar, sin esperas',
                  'Ideal para cumpleaños y grupos',
                  'Grupos de 8+ personas: te recomendamos llamar directo',
                ].map(t => (
                  <div key={t} style={{ display:'flex', alignItems:'flex-start', gap:'10px' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={C.amber} strokeWidth="3" style={{ flexShrink:0, marginTop:'2px' }}><polyline points="20 6 9 17 4 12"/></svg>
                    <span style={{ fontSize:'13px', color:C.muted, lineHeight:1.5 }}>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Divider />
              <p style={{ fontSize:'13px', color:C.muted, margin:'20px 0 12px' }}>¿Prefieres hablar directo con nosotros?</p>
              <a href={`tel:+${WHATSAPP_NUMBER}`}
                style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', padding:'13px', borderRadius:'14px', fontSize:'13px', fontWeight:600, textDecoration:'none', color:C.text, border:`1px solid ${C.border}`, transition:'border-color 0.2s' }}
                onMouseEnter={e=>(e.currentTarget.style.borderColor='rgba(196,125,59,0.35)')}
                onMouseLeave={e=>(e.currentTarget.style.borderColor=C.border)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                Llamar al local
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
