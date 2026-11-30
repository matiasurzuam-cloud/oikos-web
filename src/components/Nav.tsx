import { useState, useEffect } from 'react'
import logo from '@/imports/oikos-logo-black.webp'
import { C } from '@/theme'
import { fmt } from '@/lib/site'

const LINKS = [['Carta','#menu'],['Hoy','#hoy'],['Reservas','#reservas'],['Cómo llegar','#horarios']]

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

export default function Nav({ status: st, cartCount, cartTotal, onOpenCart }: {
  status: { open: boolean; next: string }
  cartCount: number; cartTotal: number; onOpenCart: () => void
}) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <header style={{
      position:'sticky', top:0, zIndex:40, background:'rgba(246,245,241,0.94)', backdropFilter:'blur(10px)',
      borderBottom:`1px solid ${scrolled ? C.border : 'transparent'}`, transition:'border-color 0.2s',
    }}>
      <div style={{ maxWidth:'1180px', margin:'0 auto', padding:'0 clamp(16px,4vw,32px)', height:'68px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'20px' }}>
        <a href="#" aria-label="OIKO'S, ir al inicio" style={{ display:'flex' }}><img src={logo} alt="OIKO'S" width={104} height={47} style={{ height:'46px', width:'auto' }} /></a>

        <nav aria-label="Secciones" className="hidden md:flex" style={{ gap:'28px' }}>
          {LINKS.map(([l,h])=>(
            <a key={l} href={h} style={{ fontSize:'16px', fontWeight:500, color:C.text, textDecoration:'none' }}
              onMouseEnter={e=>(e.currentTarget.style.color=C.amber)} onMouseLeave={e=>(e.currentTarget.style.color=C.text)}>{l}</a>
          ))}
        </nav>

        <div style={{ display:'flex', alignItems:'center', gap:'14px' }}>
          <p style={{ display:'flex', alignItems:'center', gap:'7px', fontSize:'15px', color:C.muted, whiteSpace:'nowrap' }}>
            <span aria-hidden="true" style={{ width:'8px', height:'8px', borderRadius:'50%', background: st.open ? '#2E7D4F' : C.red }} />
            <span><b style={{ color:C.text }}>{st.open ? 'Abierto' : 'Cerrado'}</b><span className="hidden sm:inline">, {lower(st.next)}</span></span>
          </p>
          <button onClick={onOpenCart} className={cartCount>0 ? 'btn btn-primary' : 'btn btn-ghost'} style={{ padding:'10px 14px', fontSize:'15px' }} aria-label={cartCount>0 ? `Ver pedido: ${cartCount} productos` : 'Ver pedido'}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 016 0"/></svg>
            {cartCount>0 ? <span className="num">{fmt(cartTotal)} ({cartCount})</span> : 'Pedido'}
          </button>
        </div>
      </div>
    </header>
  )
}
