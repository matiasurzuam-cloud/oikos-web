import { useState, type Ref } from 'react'
import { C } from '@/theme'
import { CATS, type MenuItem, type CartItem } from '@/data/carta'
import { Label, Reveal, SectionBackdrop } from '@/components/ui'
import MenuCard from '@/components/MenuCard'

export default function MenuSection({ menu, cart, onAdd, onQty, sectionRef }: {
  menu: MenuItem[]; cart: CartItem[]
  onAdd: (item: MenuItem, variant?: 'individual'|'grande') => void
  onQty: (cartId: string, d: number) => void
  sectionRef: Ref<HTMLElement>
}) {
  const [cat, setCat]       = useState(CATS[0].key)
  const [search, setSearch] = useState('')

  // Con búsqueda activa se busca en toda la carta, no solo en la categoría elegida
  const q = search.trim().toLowerCase()
  const filtered = menu.filter(item =>
    q ? (item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)) : item.category===cat
  )

  return (
    <section id="menu" ref={sectionRef} style={{ position:'relative', padding:'80px 32px', background:C.bg, scrollMarginTop:'64px' }}>
      <SectionBackdrop blobPosition="top-right" />
      <div style={{ position:'relative', maxWidth:'1200px', margin:'0 auto' }}>

        {/* Section header */}
        <Reveal style={{ display:'flex', flexWrap:'wrap', alignItems:'flex-end', justifyContent:'space-between', gap:'24px', marginBottom:'48px' }}>
          <div>
            <Label>Carta Digital</Label>
            <h2 className="serif" style={{ fontSize:'clamp(2rem,4vw,3.5rem)', fontWeight:900, letterSpacing:'-0.03em', color:C.text, lineHeight:1 }}>Nuestra Carta</h2>
          </div>
          <div style={{ position:'relative' }}>
            <svg style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:C.muted }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar en toda la carta…" aria-label="Buscar en la carta"
              style={{ paddingLeft:'40px', paddingRight:'16px', paddingTop:'12px', paddingBottom:'12px', borderRadius:'999px', background:C.surface, border:`1px solid ${C.border}`, color:C.text, fontSize:'13px', outline:'none', fontFamily:'inherit', width:'240px', maxWidth:'100%', transition:'border-color 0.2s' }}
              onFocus={e=>(e.target.style.borderColor=C.amber)} onBlur={e=>(e.target.style.borderColor=C.border)} />
          </div>
        </Reveal>

        {/* Category tabs */}
        {!q && (
          <div style={{ display:'flex', gap:'6px', overflowX:'auto', paddingBottom:'4px', marginBottom:'40px', scrollbarWidth:'none' }}>
            {CATS.map(c=>(
              <button key={c.key} onClick={()=>setCat(c.key)} style={{ display:'flex', alignItems:'center', gap:'6px', padding:'9px 18px', borderRadius:'999px', fontSize:'13px', fontWeight:600, whiteSpace:'nowrap', flexShrink:0, cursor:'pointer', fontFamily:'inherit', transition:'all 0.18s', background: cat===c.key?C.amber:C.surface, color: cat===c.key?'white':C.muted, border: cat===c.key?'none':`1px solid ${C.border}` }}>
                <span>{c.icon}</span>{c.label}
              </button>
            ))}
          </div>
        )}
        {q && <p style={{ fontSize:'13px', color:C.muted, marginBottom:'24px' }}>{filtered.length} resultado(s) para “{search.trim()}”</p>}

        {/* Happy hour banner */}
        {!q && cat==='tragos-y-cocteles' && (
          <div style={{ borderRadius:'20px', overflow:'hidden', marginBottom:'32px', background:'linear-gradient(135deg,#9E2A2B,#6B1718)', padding:'24px 32px', display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:'16px' }}>
            <div>
              <Label>Oferta Especial</Label>
              <p className="serif" style={{ fontSize:'22px', fontWeight:700, color:'white' }}>Happy Hour 🍹</p>
              <p style={{ fontSize:'13px', color:'rgba(255,255,255,0.55)', marginTop:'4px' }}>Cócteles seleccionados · Lun–Vie 18:00–20:00</p>
            </div>
            <div style={{ padding:'10px 22px', borderRadius:'999px', background:'rgba(255,255,255,0.1)', fontSize:'14px', fontWeight:700, color:'white', flexShrink:0 }}>Hasta −35%</div>
          </div>
        )}

        {/* Grid */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', gap:'16px' }}>
          {filtered.map(item => (
            <MenuCard key={item.id} item={item} cart={cart} onAdd={onAdd} onQty={onQty} />
          ))}
        </div>

        {filtered.length===0 && (
          <div style={{ textAlign:'center', padding:'80px 0', color:C.muted }}>
            <p className="serif" style={{ fontSize:'32px', fontWeight:700, color:C.faint, marginBottom:'8px' }}>Sin resultados</p>
            <p style={{ fontSize:'14px' }}>Intenta con otra búsqueda o categoría</p>
          </div>
        )}
      </div>
    </section>
  )
}
