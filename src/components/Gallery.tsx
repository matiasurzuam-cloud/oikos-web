import { C } from '@/theme'
import { SectionTitle } from '@/components/ui'

const PHOTOS = [
  { url:'/images/pasteleria.webp',      label:'La vitrina de pastelería' },
  { url:'/images/general-mesas.webp',   label:'El comedor, bajo las vigas de madera' },
  { url:'/images/entrada-terraza.webp', label:'La entrada de piedra hacia la terraza' },
]

export default function Gallery() {
  return (
    <section id="galeria" style={{ background:C.surface, borderTop:`1px solid ${C.border}` }}>
      <div style={{ maxWidth:'1180px', margin:'0 auto', padding:'clamp(48px,7vw,88px) clamp(16px,4vw,32px)' }}>
        <SectionTitle title="El local">
          Muros de piedra, vigas de pino y una terraza con fotos de paisajes del Maule.
        </SectionTitle>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap:'20px' }}>
          {PHOTOS.map(p => (
            <figure key={p.url}>
              <img src={p.url} alt={p.label} loading="lazy" decoding="async" style={{ width:'100%', aspectRatio:'3 / 4', objectFit:'cover', borderRadius:'10px', display:'block', background:C.faint }} />
              <figcaption style={{ marginTop:'10px', fontSize:'16px', color:C.muted }}>{p.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

// Panorámica de la terraza a todo el ancho, bajo la portada
export function Panorama() {
  return (
    <figure style={{ margin:0 }}>
      <img src="/images/terraza-historia.webp" alt="Panorámica de la terraza de OIKO'S, con fotos de paisajes en los muros" loading="lazy" decoding="async"
        style={{ width:'100%', height:'clamp(170px, 26vw, 360px)', objectFit:'cover', display:'block' }} />
      <figcaption style={{ maxWidth:'1180px', margin:'0 auto', padding:'10px clamp(16px,4vw,32px) 0', fontSize:'15px', color:C.muted }}>
        La terraza de OIKO'S
      </figcaption>
    </figure>
  )
}
