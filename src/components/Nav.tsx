import { useState, useEffect } from 'react'
import logo from '@/imports/oikos-logo-black.webp'
import { C } from '@/theme'
import { fmt } from '@/lib/site'

const LINKS = [['Carta','#menu'],['Hoy','#hoy'],['Reservas','#reservas'],['Cómo llegar','#horarios']]

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

// Sobre la foto de la portada el menú es transparente y blanco; al bajar se vuelve claro.
// El logo pequeño aparece recién cuando el logo grande de la portada ya no se ve.
export default function Nav({ status: st, cartCount, cartTotal, onOpenCart }: {
  status: { open: boolean; next: string }
  cartCount: number; cartTotal: number; onOpenCart: () => void
}) {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const fn = () => setSolid(window.scrollY > window.innerHeight * 0.55)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    window.addEventListener('resize', fn)
    return () => { window.removeEventListener('scroll', fn); window.removeEventListener('resize', fn) }
  }, [])

  const ink = solid ? C.text : '#fff'

  return (
    <header style={{
      position:'sticky', top:0, zIndex:40, height:'68px',
      background: solid ? 'rgba(246,245,241,0.94)' : 'transparent',
      backdropFilter: solid ? 'blur(10px)' : 'none',
      borderBottom:`1px solid ${solid ? C.border : 'transparent'}`,
      transition:'background-color 0.3s, border-color 0.3s',
    }}>
      <div style={{ maxWidth:'1180px', margin:'0 auto', padding:'0 clamp(16px,4vw,32px)', height:'68px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'20px' }}>
        <a href="#" aria-label="OIKO'S, ir al inicio" style={{ display:'flex', opacity: solid ? 1 : 0, pointerEvents: solid ? 'auto' : 'none', transition:'opacity 0.3s' }} tabIndex={solid ? 0 : -1}>
          <img src={logo} alt="OIKO'S" width={104} height={47} style={{ height:'46px', width:'auto' }} />
        </a>

        <nav aria-label="Secciones" className="hidden md:flex" style={{ gap:'28px' }}>
          {LINKS.map(([l,h])=>(
            <a key={l} href={h} style={{ fontSize:'16px', fontWeight:500, color:ink, textDecoration:'none', transition:'color 0.3s', textShadow: solid ? 'none' : '0 1px 8px rgba(0,0,0,0.35)' }}
              onMouseEnter={e=>(e.currentTarget.style.color = solid ? C.amber : 'rgba(255,255,255,0.75)')} onMouseLeave={e=>(e.currentTarget.style.color = ink)}>{l}</a>
          ))}
        </nav>

        <div style={{ display:'flex', alignItems:'center', gap:'14px' }}>
          <p style={{ display:'flex', alignItems:'center', gap:'7px', fontSize:'15px', color: solid ? C.muted : 'rgba(255,255,255,0.85)', whiteSpace:'nowrap', transition:'color 0.3s' }}>
            <span aria-hidden="true" style={{ width:'8px', height:'8px', borderRadius:'50%', background: st.open ? '#3FAE6A' : C.red }} />
            <span><b style={{ color:ink }}>{st.open ? 'Abierto' : 'Cerrado'}</b><span className="hidden sm:inline">, {lower(st.next)}</span></span>
          </p>
          <button onClick={onOpenCart} className={cartCount>0 ? 'btn btn-primary' : solid ? 'btn btn-ghost' : 'btn btn-light'} style={{ padding:'10px 14px', fontSize:'15px' }} aria-label={cartCount>0 ? `Ver pedido: ${cartCount} productos` : 'Ver pedido'}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 016 0"/></svg>
            {cartCount>0 ? <span className="num">{fmt(cartTotal)} ({cartCount})</span> : 'Pedido'}
          </button>
        </div>
      </div>
    </header>
  )
}
