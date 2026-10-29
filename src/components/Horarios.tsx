import { C } from '@/theme'
import { HORARIOS, ADDRESS, CITY, MAPS_URL, MAPS_EMBED_URL, WAZE_URL } from '@/lib/site'
import { Label, Reveal, SectionOrnament, SectionBackdrop } from '@/components/ui'

export default function Horarios({ status: st }: { status: { open: boolean; next: string } }) {
  return (
    <section id="horarios" style={{ position:'relative', padding:'80px 32px', background:C.bg }}>
      <SectionBackdrop blobPosition="top-right" />
      <div style={{ position:'relative', maxWidth:'1200px', margin:'0 auto' }}>
        <SectionOrnament />
        <div style={{ height:'40px' }} />
        <Reveal style={{ textAlign:'center', marginBottom:'64px' }}>
          <Label>Encuéntranos</Label>
          <h2 className="serif" style={{ fontSize:'clamp(2rem,4vw,3.5rem)', fontWeight:900, letterSpacing:'-0.03em', color:C.text }}>Horarios y Ubicación</h2>
        </Reveal>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(320px, 100%),1fr))', gap:'16px' }}>
          {/* Hours */}
          <div style={{ borderRadius:'24px', padding:'36px', background:C.surface, border:`1px solid ${C.border}` }}>
            <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'32px' }}>
              <div style={{ width:'40px', height:'40px', borderRadius:'12px', background:C.amberDim, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.amber} strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <p className="serif" style={{ fontSize:'18px', fontWeight:700, color:C.text }}>Horarios de Atención</p>
            </div>
            {HORARIOS.map(([d,h],i,arr)=>(
              <div key={d} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 0', borderBottom: i<arr.length-1?`1px solid ${C.border}`:'none' }}>
                <span style={{ fontSize:'14px', color:C.muted }}>{d}</span>
                <span style={{ fontSize:'14px', fontWeight:700, color:C.amber }}>{h}</span>
              </div>
            ))}
            <div style={{ marginTop:'24px', display:'flex', alignItems:'center', gap:'10px', padding:'14px 18px', borderRadius:'14px', background: st.open?'rgba(52,211,153,0.07)':'rgba(239,68,68,0.07)', border:`1px solid ${st.open?'rgba(52,211,153,0.15)':'rgba(239,68,68,0.15)'}` }}>
              <div style={{ width:'7px', height:'7px', borderRadius:'50%', background: st.open?'#34D399':'#F87171', flexShrink:0 }} />
              <span style={{ fontSize:'13px', fontWeight:600, color: st.open?'#34D399':'#F87171' }}>
                {st.open?`Abierto ahora · ${st.next}`:`Cerrado · ${st.next}`}
              </span>
            </div>
          </div>

          {/* Location */}
          <div style={{ borderRadius:'24px', padding:'36px', background:C.surface, border:`1px solid ${C.border}` }}>
            <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'32px' }}>
              <div style={{ width:'40px', height:'40px', borderRadius:'12px', background:C.amberDim, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.amber} strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <p className="serif" style={{ fontSize:'18px', fontWeight:700, color:C.text }}>Dónde Estamos</p>
            </div>

            <div style={{ borderRadius:'16px', overflow:'hidden', marginBottom:'24px', height:'240px', background:C.faint, position:'relative' }}>
              <iframe
                title="Ubicación OIKO'S en Google Maps"
                src={MAPS_EMBED_URL}
                width="100%" height="100%" style={{ border:0, display:'block', filter:'grayscale(0.3) contrast(1.05)' }}
                loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>

            <div style={{ marginBottom:'24px' }}>
              <p style={{ fontWeight:600, color:C.text }}>{ADDRESS}</p>
              <p style={{ fontSize:'13px', color:C.muted, marginTop:'4px' }}>{CITY}</p>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
              {([['Google Maps',MAPS_URL,true],['Waze',WAZE_URL,false]] as const).map(([l,h,p])=>(
                <a key={l} href={h} target="_blank" rel="noopener noreferrer"
                  style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'13px', borderRadius:'14px', fontSize:'13px', fontWeight:600, textDecoration:'none', transition:'all 0.2s', background: p?C.amber:C.faint, color: p?'white':C.muted, border: p?'none':`1px solid ${C.border}` }}>
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
