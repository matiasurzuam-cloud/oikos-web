import type { ReactNode } from 'react'
import oikosLogo from '@/imports/oikos-logo.png'
import { C } from '@/theme'
import { fmt } from '@/lib/site'
import { CATS, type MenuItem, type CartItem } from '@/data/carta'

const CAT_LABEL = Object.fromEntries(CATS.map(c => [c.key, `${c.icon} ${c.label}`]))

// ─── Menu Card ────────────────────────────────────────────────────────────────
function QtyStepper({ qty, onDec, onInc }: { qty: number; onDec: () => void; onInc: () => void }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
      <button onClick={onDec} aria-label="Quitar uno" style={{ width:'28px', height:'28px', borderRadius:'50%', background:C.faint, border:'none', color:C.text, cursor:'pointer', fontSize:'15px', fontWeight:700 }}>−</button>
      <span style={{ width:'16px', textAlign:'center', fontSize:'13px', fontWeight:700, color:C.text }}>{qty}</span>
      <button onClick={onInc} aria-label="Agregar uno" style={{ width:'28px', height:'28px', borderRadius:'50%', background:C.amber, border:'none', color:'white', cursor:'pointer', fontSize:'15px', fontWeight:700 }}>+</button>
    </div>
  )
}

function AddButton({ onClick, small }: { onClick: () => void; small?: boolean }) {
  return (
    <button onClick={onClick} className="menu-add" style={{ padding: small ? '6px 12px' : '8px 16px', fontSize: small ? '12px' : '13px' }}>
      + Agregar
    </button>
  )
}

const AgotadoTag = () => (
  <span style={{ padding:'6px 12px', borderRadius:'999px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', color:'#F87171', fontSize:'12px', fontWeight:700 }}>Agotado</span>
)

// Línea de carta clásica: "Nombre ········· $precio"
function PriceLine({ label, price, serif, children }: { label: ReactNode; price: ReactNode; serif?: boolean; children?: ReactNode }) {
  return (
    <div style={{ display:'flex', alignItems:'baseline', gap:'8px' }}>
      <span className={serif ? 'serif' : undefined} style={serif ? { fontSize:'18px', fontWeight:700, color:C.text, lineHeight:1.2 } : { fontSize:'13px', color:C.muted }}>{label}</span>
      <span className="menu-leader" aria-hidden="true" />
      <span style={{ fontSize: serif ? '17px' : '14px', fontWeight:800, color:C.amber, whiteSpace:'nowrap' }}>{price}</span>
      {children}
    </div>
  )
}

export default function MenuCard({ item, cart, onAdd, onQty }: {
  item: MenuItem; cart: CartItem[]
  onAdd: (item: MenuItem, variant?: 'individual'|'grande') => void
  onQty: (cartId: string, d: number) => void
}) {
  const findInCart = (cartId: string) => cart.find(c=>c.cartId===cartId)
  const action = (cartId: string, onClick: () => void, small?: boolean) => {
    if (item.agotado) return <AgotadoTag />
    const inCart = findInCart(cartId)
    return inCart
      ? <QtyStepper qty={inCart.qty} onDec={()=>onQty(cartId,-1)} onInc={()=>onQty(cartId,1)} />
      : <AddButton small={small} onClick={onClick} />
  }
  const p = item.price

  return (
    <article className="menu-card" style={{ opacity: item.agotado ? 0.6 : 1 }}>
      {/* Foto con tratamiento de marca: marco fino, esquinas ámbar, viñeta y sello OIKO'S */}
      <div className="menu-card__photo">
        <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
        <div className="menu-card__vignette" aria-hidden="true" />
        <div className="menu-card__frame" aria-hidden="true">
          <span className="menu-card__corner tl" /><span className="menu-card__corner tr" />
          <span className="menu-card__corner bl" /><span className="menu-card__corner br" />
        </div>
        <span className="menu-card__tag">{CAT_LABEL[item.category]}</span>
        <img src={oikosLogo} alt="" aria-hidden="true" className="menu-card__stamp" />
      </div>

      <div className="menu-card__body">
        <img src={oikosLogo} alt="" aria-hidden="true" className="menu-card__watermark" />

        {(p.kind === 'single' || p.kind === 'x2')
          ? <PriceLine serif label={item.name} price={<>{fmt(p.price)}{p.kind === 'x2' && <span style={{ fontSize:'11px', fontWeight:600, color:C.muted }}> x2</span>}</>} />
          : <p className="serif" style={{ fontSize:'18px', fontWeight:700, color:C.text, lineHeight:1.2 }}>{item.name}</p>}

        <div className="menu-card__ornament" aria-hidden="true"><span /><b>✦</b><span /></div>

        <p style={{ fontSize:'13px', color:'rgba(237,233,224,0.55)', lineHeight:1.6, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden', flex:1, marginBottom:'18px' }}>{item.description}</p>

        {(p.kind === 'single' || p.kind === 'x2') && (
          <div style={{ display:'flex', justifyContent:'flex-end' }}>{action(item.id, ()=>onAdd(item))}</div>
        )}

        {p.kind === 'unset' && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontSize:'13px', fontWeight:600, color:C.muted, fontStyle:'italic' }}>Precio a consultar</span>
            {item.agotado && <AgotadoTag />}
          </div>
        )}

        {p.kind === 'variant' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
            {(['individual','grande'] as const).map(variant => {
              const cartId = `${item.id}:${variant}`
              return (
                <PriceLine key={variant} label={variant === 'individual' ? 'Individual' : 'Grande'} price={fmt(variant === 'individual' ? p.individual : p.grande)}>
                  <span style={{ marginLeft:'6px' }}>{action(cartId, ()=>onAdd(item, variant), true)}</span>
                </PriceLine>
              )
            })}
          </div>
        )}
      </div>
    </article>
  )
}
