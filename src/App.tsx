import { useState, useEffect, useMemo, useRef } from 'react'
import { C } from '@/theme'
import { getStatus, fmt, whatsappUrl } from '@/lib/site'
import { tablesDB, isAppwriteConfigured, APPWRITE_DATABASE_ID, APPWRITE_COLLECTION_ID, PLATO_DEL_DIA_ROW_IDS, PROMO_PIZZA_DEL_MES_ROW_ID, fetchCartaOverrides } from '@/lib/appwrite'
import { buildMenu, MARQUEE, type MenuItem, type CartItem, type CartaOverrides } from '@/data/carta'
import { EMPTY_PROMO, type PlatoDelDia, type PlatoDelDiaRow } from '@/components/Promos'
import { WhatsAppIcon } from '@/components/ui'
import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import MenuSection from '@/components/MenuSection'
import ReservationSection from '@/components/ReservationSection'
import Gallery from '@/components/Gallery'
import Horarios from '@/components/Horarios'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import AdminDrawer from '@/components/AdminDrawer'

// El panel admin no tiene botón público: se abre entrando a oikos…/#admin
const isAdminHash = () => window.location.hash === '#admin'

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [cart, setCart]       = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [platosDelDia, setPlatosDelDia] = useState<PlatoDelDia[]>(PLATO_DEL_DIA_ROW_IDS.map(() => EMPTY_PROMO))
  const [pizzaDelMes, setPizzaDelMes] = useState<PlatoDelDia>(EMPTY_PROMO)
  const [cartaOverrides, setCartaOverrides] = useState<CartaOverrides>({})
  const [adminOpen, setAdminOpen] = useState(isAdminHash)
  const menuRef = useRef<HTMLElement>(null)
  const st = getStatus()
  const menu = useMemo(() => buildMenu(cartaOverrides), [cartaOverrides])

  useEffect(() => {
    const fn = () => setAdminOpen(isAdminHash())
    window.addEventListener('hashchange', fn)
    return () => window.removeEventListener('hashchange', fn)
  }, [])

  useEffect(() => {
    if (!isAppwriteConfigured) return
    const toPromo = (row: PlatoDelDiaRow): PlatoDelDia => ({ activo: Boolean(row.activo), nombre: row.nombre ?? '', descripcion: row.descripcion ?? '', precio: row.precio ?? '' })

    Promise.allSettled(
      PLATO_DEL_DIA_ROW_IDS.map(rowId => tablesDB.getRow<PlatoDelDiaRow>({ databaseId: APPWRITE_DATABASE_ID, tableId: APPWRITE_COLLECTION_ID, rowId }))
    ).then(results => setPlatosDelDia(results.map(r => r.status === 'fulfilled' ? toPromo(r.value) : EMPTY_PROMO)))

    tablesDB.getRow<PlatoDelDiaRow>({ databaseId: APPWRITE_DATABASE_ID, tableId: APPWRITE_COLLECTION_ID, rowId: PROMO_PIZZA_DEL_MES_ROW_ID })
      .then(row => setPizzaDelMes(toPromo(row)))
      .catch(() => { /* no hay promo cargada todavía — la tarjeta se mantiene oculta */ })

    fetchCartaOverrides()
      .then(setCartaOverrides)
      .catch(() => { /* sin cambios cargados — se usa la carta de menu.json */ })
  }, [])

  const closeAdmin = () => {
    setAdminOpen(false)
    history.replaceState(null, '', window.location.pathname + window.location.search)
  }

  const addToCart = (item: MenuItem, variant?: 'individual'|'grande') => {
    if (item.agotado) return
    let unitPrice: number
    let suffix = ''
    if (item.price.kind === 'variant') {
      if (!variant) return
      unitPrice = variant === 'individual' ? item.price.individual : item.price.grande
      suffix = variant === 'individual' ? ' (Individual)' : ' (Grande)'
    } else if (item.price.kind === 'x2') {
      unitPrice = item.price.price
      suffix = ' (x2)'
    } else if (item.price.kind === 'single') {
      unitPrice = item.price.price
    } else {
      return
    }
    const cartId = variant ? `${item.id}:${variant}` : item.id
    const name = item.name + suffix
    setCart(p => {
      const ex = p.find(i=>i.cartId===cartId)
      return ex ? p.map(i=>i.cartId===cartId?{...i,qty:i.qty+1}:i) : [...p,{ cartId, name, unitPrice, qty:1, image:item.image }]
    })
  }
  const handleQty    = (cartId:string,d:number) => setCart(p=>p.map(i=>i.cartId===cartId?{...i,qty:Math.max(0,i.qty+d)}:i).filter(i=>i.qty>0))
  const handleRemove = (cartId:string)           => setCart(p=>p.filter(i=>i.cartId!==cartId))

  const cartCount = cart.reduce((s,i)=>s+i.qty,0)
  const cartTotal = cart.reduce((s,i)=>s+i.unitPrice*i.qty,0)

  return (
    <div style={{ minHeight:'100vh', background:C.bg, color:C.text, fontFamily:"'Plus Jakarta Sans',system-ui,sans-serif" }}>

      <Nav status={st} cartCount={cartCount} cartTotal={cartTotal} onOpenCart={()=>setCartOpen(true)} />

      <main>
        <Hero onVerMenu={()=>menuRef.current?.scrollIntoView({behavior:'smooth'})} pizzaDelMes={pizzaDelMes} platosDelDia={platosDelDia} />

        {/* ── MARQUEE ───────────────────────────────────────────────────────── */}
        <div aria-hidden="true" style={{ overflow:'hidden', borderTop:`1px solid ${C.border}`, borderBottom:`1px solid ${C.border}`, padding:'18px 0', background:C.surface }}>
          <div className="marquee" style={{ display:'flex', gap:'40px', width:'max-content', whiteSpace:'nowrap' }}>
            {[...MARQUEE,...MARQUEE,...MARQUEE].map((t,i)=>(
              <span key={i} style={{ display:'flex', alignItems:'center', gap:'40px' }}>
                <span style={{ fontSize:'12px', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', color:C.muted }}>{t}</span>
                <span style={{ color:C.amber, fontSize:'10px' }}>✦</span>
              </span>
            ))}
          </div>
        </div>

        <MenuSection menu={menu} cart={cart} onAdd={addToCart} onQty={handleQty} sectionRef={menuRef} />
        <ReservationSection />
        <Gallery />
        <Horarios status={st} />
      </main>

      <Footer />

      {/* Floating buttons: WhatsApp siempre, carrito cuando tiene productos */}
      {!cartOpen && (
        <div style={{ position:'fixed', bottom:'24px', right:'24px', zIndex:30, display:'flex', alignItems:'center', gap:'12px' }}>
          {cartCount>0 && (
            <button onClick={()=>setCartOpen(true)} style={{ display:'flex', alignItems:'center', gap:'10px', padding:'14px 22px', borderRadius:'999px', background:C.amber, color:'white', border:'none', cursor:'pointer', fontWeight:700, fontSize:'14px', fontFamily:'inherit', boxShadow:'0 8px 32px rgba(196,125,59,0.35)', transition:'transform 0.2s' }}
              onMouseEnter={e=>(e.currentTarget.style.transform='translateY(-2px)')}
              onMouseLeave={e=>(e.currentTarget.style.transform='translateY(0)')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.98-1.68L21 6H6"/></svg>
              {cartCount} ítems · {fmt(cartTotal)}
            </button>
          )}
          <a href={whatsappUrl("¡Hola OIKO'S! Tengo una consulta.")} target="_blank" rel="noopener noreferrer" aria-label="Escríbenos por WhatsApp"
            style={{ width:'54px', height:'54px', borderRadius:'50%', background:'#25D366', color:'white', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 28px rgba(37,211,102,0.35)', transition:'transform 0.2s', flexShrink:0 }}
            onMouseEnter={e=>(e.currentTarget.style.transform='translateY(-2px)')}
            onMouseLeave={e=>(e.currentTarget.style.transform='translateY(0)')}>
            <WhatsAppIcon size={26} />
          </a>
        </div>
      )}

      {cartOpen && <CartDrawer cart={cart} onClose={()=>setCartOpen(false)} onQty={handleQty} onRemove={handleRemove} />}
      {adminOpen && <AdminDrawer onClose={closeAdmin} cartaOverrides={cartaOverrides} onCartaChange={(id, o) => setCartaOverrides(p => ({ ...p, [id]: o }))} />}
    </div>
  )
}
