import { C } from '@/theme'
import { HORARIOS, ADDRESS, CITY, MAPS_URL, MAPS_EMBED_URL, WAZE_URL } from '@/lib/site'
import { SectionTitle } from '@/components/ui'

export default function Horarios({ status: st }: { status: { open: boolean; next: string } }) {
  const today = new Date().getDay()
  return (
    <section id="horarios" className="on-dark" style={{ background:'#1D1A17' }}>
      <div style={{ maxWidth:'1180px', margin:'0 auto', padding:'clamp(48px,7vw,88px) clamp(16px,4vw,32px)' }}>
      <SectionTitle title="Horario y cómo llegar">
        {st.open ? `Ahora estamos abiertos. ${st.next}.` : `Ahora estamos cerrados. ${st.next}.`}
      </SectionTitle>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap:'clamp(28px,5vw,56px)', alignItems:'start' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'18px' }}>
          <caption style={{ position:'absolute', width:1, height:1, overflow:'hidden', clip:'rect(0 0 0 0)' }}>Horario de atención</caption>
          <tbody>
            {HORARIOS.map(h => {
              const isToday = h.days.includes(today)
              return (
                <tr key={h.label} style={{ borderBottom:'1px solid rgba(255,255,255,0.14)', background: isToday ? 'rgba(192,132,70,0.22)' : 'transparent' }}>
                  <th scope="row" style={{ textAlign:'left', fontWeight: isToday ? 700 : 400, padding:'14px 12px', color:'#fff' }}>
                    {h.label}{isToday && <span style={{ marginLeft:'10px', fontSize:'14px', fontWeight:700, color:'#E0A66B' }}>hoy</span>}
                  </th>
                  <td className="num" style={{ textAlign:'right', padding:'14px 12px', fontWeight: isToday ? 700 : 400 }}>{h.hours}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <div>
          <iframe title="Ubicación de OIKO'S en Google Maps" src={MAPS_EMBED_URL} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            style={{ width:'100%', height:'260px', border:0, borderRadius:'10px', display:'block', background:C.faint }} />
          <p style={{ marginTop:'14px', fontSize:'18px', fontWeight:700 }}>{ADDRESS}</p>
          <p style={{ fontSize:'16px', color:'rgba(255,255,255,0.7)' }}>{CITY}</p>
          <div style={{ display:'flex', gap:'10px', marginTop:'16px', flexWrap:'wrap' }}>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Abrir en Google Maps</a>
            <a href={WAZE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-light">Abrir en Waze</a>
          </div>
        </div>
      </div>
      </div>
    </section>
  )
}
