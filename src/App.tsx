import { useState, useEffect, useMemo, useRef } from 'react'
import { C } from '@/theme'
import { getStatus, fmt, whatsappUrl, SOCIAL } from '@/lib/site'
import { tablesDB, isAppwriteConfigured, APPWRITE_DATABASE_ID, APPWRITE_COLLECTION_ID, PROMO_PIZZA_DEL_MES_ROW_ID, fetchCartaOverrides, fetchAlmuerzosHoy } from '@/lib/appwrite'
import { buildMenu, type MenuItem, type CartItem, type CartaOverrides } from '@/data/carta'
import { EMPTY_PROMO, type PlatoDelDia, type PlatoDelDiaRow } from '@/components/Promos'
import { WhatsAppIcon } from '@/components/ui'
import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import MenuSection from '@/components/MenuSection'
import ReservationSection from '@/components/ReservationSection'
import Gallery from '@/components/Gallery'
import Destacados from '@/components/Destacados'
import Horarios from '@/components/Horarios'
import Footer from '@/components/Footer'
import CartDrawer from '@/components/CartDrawer'
import AdminDrawer from '@/components/AdminDrawer'
import { Lamp, useMagnetic } from '@/components/Effects'

// El panel admin no tiene botón público: se abre entrando a oikos…/#admin
const isAdminHash = () => window.location.hash === '#admin'

const toPromo = (row: PlatoDelDiaRow): PlatoDelDia => ({ activo: Boolean(row.activo), nombre: row.nombre ?? '', descripcion: row.descripcion ?? '', precio: row.precio ?? '' })

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [cart, setCart]       = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [platosDelDia, setPlatosDelDia] = useState<PlatoDelDia[]>([])
  const [pizzaDelMes, setPizzaDelMes] = useState<PlatoDelDia>(EMPTY_PROMO)
  const [cartaOverrides, setCartaOverrides] = useState<CartaOverrides>({})
  const [adminOpen, setAdminOpen] = useState(isAdminHash)
  const menuRef = useRef<HTMLElement>(null)
  const st = getStatus()
  const menu = useMemo(() => buildMenu(cartaOverrides), [cartaOverrides])
  useMagnetic()

  useEffect(() => {
    const fn = () => setAdminOpen(isAdminHash())
    window.addEventListener('hashchange', fn)
    return () => window.removeEventListener('hashchange', fn)
  }, [])

  // Almuerzos publicados hoy (los de días anteriores no se muestran) y pizza del mes
  const loadPromos = () => {
    if (!isAppwriteConfigured) return
    fetchAlmuerzosHoy()
      .then(rows => setPlatosDelDia(rows.map(toPromo)))
      .catch(() => setPlatosDelDia([]))
    tablesDB.getRow<PlatoDelDiaRow>({ databaseId: APPWRITE_DATABASE_ID, tableId: APPWRITE_COLLECTION_ID, rowId: PROMO_PIZZA_DEL_MES_ROW_ID })
      .then(row => setPizzaDelMes(toPromo(row)))
      .catch(() => { /* no hay promo cargada todavía — la tarjeta se mantiene oculta */ })
  }

  useEffect(() => {
    if (!isAppwriteConfigured) return
    loadPromos()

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
    <div style={{ minHeight:'100vh', background:C.bg, color:C.text }}>

      <Lamp />
      <Nav status={st} cartCount={cartCount} cartTotal={cartTotal} onOpenCart={()=>setCartOpen(true)} />

      <main>
        <Hero onVerMenu={()=>menuRef.current?.scrollIntoView({behavior:'smooth'})} pizzaDelMes={pizzaDelMes} platosDelDia={platosDelDia} open={st.open} />
        <Destacados menu={menu} />
        <MenuSection menu={menu} cart={cart} onAdd={addToCart} onQty={handleQty} sectionRef={menuRef} />
        <ReservationSection />
        <Gallery />
        <Horarios status={st} />
      </main>

      <Footer />

      {/* Botones flotantes: WhatsApp siempre, pedido cuando tiene productos */}
      {!cartOpen && (
        <div style={{ position:'fixed', bottom:'20px', right:'20px', zIndex:30, display:'flex', alignItems:'flex-end', gap:'10px' }}>
          {cartCount>0 && (
            <button onClick={()=>setCartOpen(true)} className="btn btn-primary" style={{ borderRadius:'999px', boxShadow:'0 8px 24px rgba(122,31,43,0.3)' }}>
              Ver pedido <span className="num">{fmt(cartTotal)}</span>
            </button>
          )}
          <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
          <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" aria-label="Ver @oikos_restaurante en Instagram" className="fab-instagram">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
          </a>
          <a href={whatsappUrl("¡Hola OIKO'S! Tengo una consulta.")} target="_blank" rel="noopener noreferrer" aria-label="Escribir al local por WhatsApp"
            style={{ width:'54px', height:'54px', borderRadius:'50%', background:'#25D366', color:'white', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 6px 20px rgba(0,0,0,0.18)', flexShrink:0 }}>
            <WhatsAppIcon size={26} />
          </a>
          </div>
        </div>
      )}

      {cartOpen && <CartDrawer cart={cart} onClose={()=>setCartOpen(false)} onQty={handleQty} onRemove={handleRemove} />}
      {adminOpen && <AdminDrawer onClose={closeAdmin} onPromosChange={loadPromos} cartaOverrides={cartaOverrides} onCartaChange={(id, o) => setCartaOverrides(p => ({ ...p, [id]: o }))} />}
    </div>
  )
}
