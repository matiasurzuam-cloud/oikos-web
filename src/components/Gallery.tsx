import { useEffect, useRef } from 'react'
import { C } from '@/theme'
import { SectionTitle } from '@/components/ui'

const PHOTOS = [
  { url:'/images/pasteleria.webp',      label:'La vitrina de pastelería' },
  { url:'/images/general-mesas.webp',   label:'El comedor, bajo las vigas de madera' },
  { url:'/images/entrada-terraza.webp', label:'La entrada de piedra hacia la terraza' },
]

export default function Gallery() {
  const grid = useRef<HTMLDivElement>(null)

  // Las fotos se revelan de abajo hacia arriba cuando entran en pantalla, una tras otra
  useEffect(() => {
    const imgs = grid.current?.querySelectorAll('.reveal-photo')
    if (!imgs) return
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
    }), { threshold: 0.2 })
    imgs.forEach(i => io.observe(i))
    return () => io.disconnect()
  }, [])

  return (
    <section id="galeria" style={{ background:C.surface, borderTop:`1px solid ${C.border}` }}>
      <div style={{ maxWidth:'1180px', margin:'0 auto', padding:'clamp(48px,7vw,88px) clamp(16px,4vw,32px)' }}>
        <SectionTitle title="El local">
          Muros de piedra, vigas de pino y una terraza con fotos de paisajes del Maule.
        </SectionTitle>
        <div ref={grid} style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap:'20px' }}>
          {PHOTOS.map((p, i) => (
            <figure key={p.url}>
              <img src={p.url} alt={p.label} loading="lazy" decoding="async" className="reveal-photo" style={{ transitionDelay:`${i * 0.15}s`, width:'100%', aspectRatio:'3 / 4', objectFit:'cover', borderRadius:'10px', display:'block', background:C.faint }} />
              <figcaption style={{ marginTop:'10px', fontSize:'16px', color:C.muted }}>{p.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

