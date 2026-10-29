import { C } from '@/theme'
import { GALLERY } from '@/data/carta'
import { Label, Reveal, SectionOrnament, SectionBackdrop } from '@/components/ui'

export default function Gallery() {
  return (
    <section id="galeria" style={{ position:'relative', padding:'80px 32px', background:C.surface, overflowX:'clip' }}>
      <SectionBackdrop blobPosition="bottom-left" />
      <div style={{ position:'relative', maxWidth:'1200px', margin:'0 auto' }}>
        <SectionOrnament />
        <div style={{ height:'40px' }} />
        <Reveal style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', alignItems:'end', gap:'24px', marginBottom:'48px' }}>
          <div>
            <Label>Nuestro Espacio</Label>
            <h2 className="serif" style={{ fontSize:'clamp(2rem,4vw,3.5rem)', fontWeight:900, letterSpacing:'-0.03em', color:C.text, lineHeight:1 }}>Tradición y Calidez</h2>
          </div>
          <p style={{ fontSize:'14px', lineHeight:1.7, color:C.muted }}>
            Arcos de piedra natural, vigas de madera noble y una vitrina de pastelería artesanal que te invita a quedarte.
          </p>
        </Reveal>
      </div>

      {/* Panorámica de la terraza — muros con fotografías de paisajes que le dan identidad al espacio. Full-bleed: ignora el maxWidth de la sección para ocupar todo el ancho de la ventana */}
      <Reveal style={{ position:'relative', width:'100vw', left:'50%', transform:'translateX(-50%)', overflow:'hidden', aspectRatio:'3 / 1', background:C.faint, marginBottom:'48px' }}>
        <img src="/images/terraza-historia.webp" alt="Terraza de OIKO'S con fotografías de paisajes en los muros" loading="lazy" decoding="async" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(7,6,10,0.65) 0%, transparent 45%)', pointerEvents:'none' }} />
        <p className="serif" style={{ position:'absolute', bottom:'20px', left:'32px', right:'32px', fontSize:'clamp(16px,2.4vw,24px)', fontWeight:700, color:'white', maxWidth:'1200px', margin:'0 auto' }}>Nuestra Terraza — Rincones con Historia</p>
      </Reveal>

      <div style={{ position:'relative', maxWidth:'1200px', margin:'0 auto' }}>
        {/* Photo grid — all three shown together, same 3:4 aspect as the source photos so nothing gets cropped */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'16px' }}>
          {GALLERY.map(img => (
            <div key={img.url} style={{ position:'relative', borderRadius:'24px', overflow:'hidden', aspectRatio:'3 / 4', background:C.faint }}>
              <img src={img.url} alt={img.label} loading="lazy" decoding="async" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block', transition:'transform 0.5s' }}
                onMouseEnter={e=>(e.currentTarget.style.transform='scale(1.05)')}
                onMouseLeave={e=>(e.currentTarget.style.transform='scale(1)')} />
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(7,6,10,0.6) 0%, transparent 45%)', pointerEvents:'none' }} />
              <p className="serif" style={{ position:'absolute', bottom:'20px', left:'20px', right:'20px', fontSize:'18px', fontWeight:700, color:'white' }}>{img.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
