import { useState, useEffect } from 'react'
import oikosLogo from '@/imports/oikos-logo.png'
import { C } from '@/theme'
import { fmt } from '@/lib/site'

const LINKS = [['Menú','#menu'],['Reservas','#reservas'],['Ambiente','#galeria'],['Horarios','#horarios']]

export default function Nav({ status, cartCount, cartTotal, onOpenCart }: {
  status: { open: boolean; next: string }
  cartCount: number; cartTotal: number; onOpenCart: () => void
}) {
  const [scrolled, setScrolled] = useState(false)
  const st = status

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 32)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <nav style={{
      position:'fixed', top:0, left:0, right:0, zIndex:40,
      background: scrolled ? 'rgba(7,6,10,0.88)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? `1px solid ${C.border}` : 'none',
      transition:'all 0.3s',
    }}>
      <div style={{ maxWidth:'1200px', margin:'0 auto', padding:'0 32px', height:'64px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'24px' }}>
        <a href="#" aria-label="OIKO'S — inicio"><img src={oikosLogo} alt="OIKO'S" style={{ height:'50px', objectFit:'contain', filter:'drop-shadow(0 0 14px rgba(196,125,59,0.35))' }} /></a>

        <div style={{ display:'flex', alignItems:'center', gap:'32px' }}>
          <div style={{ display:'none', alignItems:'center', gap:'32px' }} className="hidden md:flex">
            {LINKS.map(([l,h])=>(
              <a key={l} href={h} style={{ fontSize:'13px', fontWeight:500, color:C.muted, textDecoration:'none', transition:'color 0.2s' }}
                onMouseEnter={e=>(e.currentTarget.style.color=C.amber)}
                onMouseLeave={e=>(e.currentTarget.style.color=C.muted)}>{l}</a>
            ))}
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
            <div title={st.open ? `Abierto — ${st.next}` : `Cerrado — ${st.next}`}
              style={{ display:'flex', alignItems:'center', gap:'6px', padding:'6px 12px', borderRadius:'999px', background: st.open?'rgba(52,211,153,0.08)':'rgba(239,68,68,0.08)', border:`1px solid ${st.open?'rgba(52,211,153,0.18)':'rgba(239,68,68,0.18)'}`, cursor:'default' }}>
              <div style={{ width:'6px', height:'6px', borderRadius:'50%', background: st.open?'#34D399':'#F87171', animation: st.open?'pulse 2s infinite':'', flexShrink:0 }} />
              <span style={{ fontSize:'11px', fontWeight:700, letterSpacing:'0.05em', color: st.open?'#34D399':'#F87171', whiteSpace:'nowrap' }}>{st.open?'ABIERTO':'CERRADO'}</span>
              <span className="hidden sm:inline" style={{ fontSize:'11px', color: st.open?'rgba(52,211,153,0.7)':'rgba(239,68,68,0.7)', whiteSpace:'nowrap' }}>· {st.next}</span>
            </div>
            <button onClick={onOpenCart} style={{ display:'flex', alignItems:'center', gap:'8px', padding:'8px 16px', borderRadius:'999px', background:cartCount>0?C.amber:C.faint, color:'white', border:'none', cursor:'pointer', fontSize:'13px', fontWeight:600, fontFamily:'inherit', transition:'all 0.2s' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.98-1.68L21 6H6"/></svg>
              {cartCount>0 ? `${cartCount} · ${fmt(cartTotal)}` : 'Carrito'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
