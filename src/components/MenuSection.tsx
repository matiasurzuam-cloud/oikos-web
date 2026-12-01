import { useState, useEffect, type Ref } from 'react'
import { C } from '@/theme'
import { HAPPY_HOUR } from '@/lib/site'
import { CATS, type MenuItem, type CartItem } from '@/data/carta'
import { SectionTitle } from '@/components/ui'
import MenuCard from '@/components/MenuCard'

// Foto de portada de cada categoría (un plato de esa categoría con buena foto)
const COVER: Record<string, string> = {
  cafeteria: 'capuchino', almuerzos: 'pollo-asado-con-papas-fritas', churrasco: 'churrasco-al-plato', ave: 'ave-italiana',
  mechada: 'mechada-italiana', lomo: 'lomo-italiano', 'al-plato': 'mechada-al-plato-italiana', pizzas: 'oikos',
  postres: 'cheesecake-de-chocolate', 'papas-y-snacks': 'chorrillana', 'tragos-y-cocteles': 'mojito-sabores',
}

// Foto del plato en grande al tocar la miniatura
function Lightbox({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label={item.name} onClick={onClose}
      style={{ position:'fixed', inset:0, zIndex:60, background:'rgba(35,32,28,0.82)', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
      <figure className="lightbox" onClick={e => e.stopPropagation()} style={{ background:C.surface, borderRadius:'12px', overflow:'hidden', maxWidth:'min(560px, 100%)', width:'100%' }}>
        <img src={item.image} alt={item.name} style={{ width:'100%', maxHeight:'70vh', objectFit:'cover', display:'block' }} />
        <figcaption style={{ padding:'16px 18px', display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'16px' }}>
          <div>
            <p className="serif" style={{ fontSize:'22px', fontWeight:700 }}>{item.name}</p>
            <p style={{ fontSize:'15px', color:C.muted, marginTop:'2px' }}>{item.description}</p>
          </div>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding:'9px 14px', fontSize:'15px' }} autoFocus>Cerrar</button>
        </figcaption>
      </figure>
    </div>
  )
}

export default function MenuSection({ menu, cart, onAdd, onQty, sectionRef }: {
  menu: MenuItem[]; cart: CartItem[]
  onAdd: (item: MenuItem, variant?: 'individual'|'grande') => void
  onQty: (cartId: string, d: number) => void
  sectionRef: Ref<HTMLElement>
}) {
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(CATS[0].key)
  const [zoom, setZoom] = useState<MenuItem | null>(null)

  const q = search.trim().toLowerCase()
  const results = q ? menu.filter(i => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)) : []

  // Muestra solo la categoría elegida; si el título quedó arriba de la pantalla, vuelve a él
  const goTo = (key: string) => {
    setSearch('')
    setActive(key)
    requestAnimationFrame(() => {
      const el = document.getElementById('carta-lista')
      if (el && el.getBoundingClientRect().top < 130) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  // La franja "De nuestra cocina" pide abrir una categoría: se muestra y se baja a la carta
  useEffect(() => {
    const fn = (e: Event) => {
      const key = (e as CustomEvent<string>).detail
      if (!CATS.some(c => c.key === key)) return
      setSearch(''); setActive(key)
      requestAnimationFrame(() => document.getElementById('carta-lista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
    window.addEventListener('oikos:categoria', fn)
    return () => window.removeEventListener('oikos:categoria', fn)
  }, [])

  const rows = (items: MenuItem[]) => (
    <div className="dish-grid">
      {items.map(item => <MenuCard key={item.id} item={item} cart={cart} onAdd={onAdd} onQty={onQty} onZoom={setZoom} />)}
    </div>
  )

  return (
    <section id="menu" ref={sectionRef} style={{ background:'transparent', borderTop:`1px solid ${C.border}`, borderBottom:`1px solid ${C.border}` }}>
      <div style={{ maxWidth:'1180px', margin:'0 auto', padding:'clamp(48px,7vw,88px) clamp(16px,4vw,32px)' }}>
        <div style={{ display:'flex', flexWrap:'wrap', alignItems:'flex-end', justifyContent:'space-between', gap:'16px 32px' }}>
          <SectionTitle title="La carta">Toca una foto para verla en grande. Puedes armar tu pedido y enviarlo por WhatsApp.</SectionTitle>
          <label style={{ marginBottom:'32px', display:'block', width:'min(100%, 300px)' }}>
            <span style={{ display:'block', fontSize:'14px', fontWeight:700, marginBottom:'6px' }}>Buscar un plato</span>
            <input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Ej: pizza, lomo, cheesecake"
              style={{ width:'100%', padding:'11px 14px', borderRadius:'8px', border:`1px solid ${C.border}`, background:C.bg, fontFamily:'inherit', fontSize:'16px', color:C.text, outline:'none' }}
              onFocus={e=>(e.target.style.borderColor=C.pino)} onBlur={e=>(e.target.style.borderColor=C.border)} />
          </label>
        </div>

        {/* Índice en la barra horizontal (mobile) */}
        <nav aria-label="Categorías de la carta" className="flex lg:hidden" style={{ position:'sticky', top:'68px', zIndex:5, background:'rgba(20,17,14,0.92)', backdropFilter:'blur(12px)', margin:'0 calc(-1 * clamp(16px,4vw,32px))', padding:'10px clamp(16px,4vw,32px)', borderBottom:`1px solid ${C.border}`, gap:'8px', overflowX:'auto', scrollbarWidth:'none' }}>
          {CATS.map(c => (
            <button key={c.key} onClick={()=>goTo(c.key)} aria-current={!q && active===c.key}
              style={{ flexShrink:0, padding:'8px 14px', borderRadius:'999px', fontFamily:'inherit', fontSize:'15px', cursor:'pointer', whiteSpace:'nowrap',
                background: !q && active===c.key ? C.text : C.bg, color: !q && active===c.key ? C.surface : C.text, border:`1px solid ${!q && active===c.key ? C.text : C.border}` }}>
              {c.label}
            </button>
          ))}
        </nav>

        <div style={{ display:'grid', gap:'48px' }} className="lg:grid-cols-[200px_1fr]">
          {/* Índice fijo al costado (escritorio) */}
          <nav aria-label="Categorías de la carta" className="hidden lg:block" style={{ position:'sticky', top:'96px', alignSelf:'start' }}>
            {CATS.map(c => (
              <button key={c.key} className="cat-link" onClick={()=>goTo(c.key)} aria-current={!q && active===c.key}>{c.label}</button>
            ))}
          </nav>

          <div id="carta-lista" style={{ minWidth:0, paddingTop:'8px', scrollMarginTop:'130px' }}>
            {q ? (
              <>
                <p style={{ fontSize:'16px', color:C.muted, marginBottom:'8px' }}>
                  {results.length === 0 ? `No encontramos platos con "${search.trim()}". Prueba con otra palabra o revisa la carta por categoría.` : `${results.length} ${results.length === 1 ? 'plato' : 'platos'} con "${search.trim()}"`}
                </p>
                {rows(results)}
              </>
            ) : CATS.filter(c => c.key === active).map(c => {
              const items = menu.filter(i => i.category === c.key)
              return (
                <section key={c.key} id={`cat-${c.key}`} aria-labelledby={`h-${c.key}`} style={{ scrollMarginTop:'64px', marginBottom:'44px' }}>
                  <header className="cat-banner">
                    <img src={menu.find(i => i.id === COVER[c.key])?.image ?? items[0]?.image} alt="" decoding="async" />
                    <div>
                      <h3 id={`h-${c.key}`} className="serif">{c.label}</h3>
                      <p>{items.length} {items.length === 1 ? 'opción' : 'opciones'}{c.key === 'tragos-y-cocteles' && `. ${HAPPY_HOUR}`}</p>
                    </div>
                  </header>
                  {rows(items)}
                </section>
              )
            })}
          </div>
        </div>
      </div>
      {zoom && <Lightbox item={zoom} onClose={() => setZoom(null)} />}
    </section>
  )
}
