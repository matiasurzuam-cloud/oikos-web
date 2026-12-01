import { useRef } from 'react'
import { C } from '@/theme'
import { fmt } from '@/lib/site'
import { CATS, type MenuItem } from '@/data/carta'
import { ChalkTitle } from '@/components/Effects'

// Una selección de platos con buena foto, de distintas categorías de la carta
const IDS = ['pollo-asado-con-papas-fritas', 'lomo-italiano', 'oikos', 'cheesecake-de-chocolate', 'chorrillana', 'mechada-italiana', 'pie-de-limon', 'mojito-sabores', 'papas-fritas', 'capuchino']

// Abre la categoría del plato en la carta (MenuSection escucha este evento)
export const abrirCategoria = (key: string) => window.dispatchEvent(new CustomEvent('oikos:categoria', { detail: key }))

const precioDesde = (item: MenuItem) => {
  const p = item.price
  if (p.kind === 'single' || p.kind === 'x2') return fmt(p.price)
  if (p.kind === 'variant') return `desde ${fmt(Math.min(p.individual, p.grande))}`
  return ''
}

export default function Destacados({ menu }: { menu: MenuItem[] }) {
  const strip = useRef<HTMLDivElement>(null)
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 })
  const items = IDS.map(id => menu.find(i => i.id === id)).filter((i): i is MenuItem => Boolean(i))

  const by = (dir: number) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.8, behavior: 'smooth' })

  // Arrastrar con el mouse en computador; en celular el desplazamiento táctil es nativo
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !strip.current) return
    drag.current = { down: true, moved: false, x: e.clientX, left: strip.current.scrollLeft }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.down || !strip.current) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; strip.current.classList.add('is-dragging') }
    if (d.moved) strip.current.scrollLeft = d.left - dx
  }
  const endDrag = () => {
    drag.current.down = false
    strip.current?.classList.remove('is-dragging')
  }

  return (
    <section id="destacados" aria-labelledby="h-destacados" style={{ padding:'clamp(48px,7vw,88px) 0 clamp(24px,4vw,40px)' }}>
      <div style={{ maxWidth:'1180px', margin:'0 auto', padding:'0 clamp(16px,4vw,32px)', display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:'16px', marginBottom:'24px' }}>
        <div>
          <ChalkTitle id="h-destacados" className="serif" text="De nuestra cocina" style={{ fontSize:'clamp(2rem,4.2vw,3rem)', fontWeight:800, lineHeight:1.05 }} />
          <p style={{ marginTop:'8px', fontSize:'17px', color:C.muted }}>Desliza para ver más. Toca un plato para abrir su sección en la carta.</p>
        </div>
        <div className="hidden md:flex" style={{ gap:'10px', flexShrink:0 }}>
          <button className="strip-nav" onClick={() => by(-1)} aria-label="Ver platos anteriores">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
          </button>
          <button className="strip-nav" onClick={() => by(1)} aria-label="Ver más platos">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
          </button>
        </div>
      </div>

      <div ref={strip} className="strip"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerLeave={endDrag}
        onClickCapture={e => { if (drag.current.moved) { e.stopPropagation(); e.preventDefault(); drag.current.moved = false } }}>
        {items.map(item => (
          <button key={item.id} className="strip-card" onClick={() => abrirCategoria(item.category)} onDragStart={e => e.preventDefault()}>
            <div className="strip-card__img">
              <img src={item.image} alt="" loading="lazy" decoding="async" draggable={false} />
              <span className="strip-card__tag">{CATS.find(c => c.key === item.category)?.label}</span>
            </div>
            <div style={{ display:'flex', alignItems:'baseline', justifyContent:'space-between', gap:'10px', marginTop:'12px' }}>
              <span className="serif" style={{ fontSize:'21px', fontWeight:700, lineHeight:1.2 }}>{item.name}</span>
              <span className="num" style={{ fontSize:'16px', fontWeight:700, color:C.accent, whiteSpace:'nowrap' }}>{precioDesde(item)}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
