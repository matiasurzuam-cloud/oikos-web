import oikosWatermark from '@/imports/oikos-logo-watermark.png'
import { C } from '@/theme'
import { fmt } from '@/lib/site'
import type { MenuItem, CartItem } from '@/data/carta'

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
    <button onClick={onClick} style={{ display:'flex', alignItems:'center', gap:'6px', padding: small ? '6px 12px' : '8px 16px', borderRadius:'999px', background:C.amberDim, color:C.amber, border:`1px solid rgba(196,125,59,0.2)`, cursor:'pointer', fontSize: small ? '12px' : '13px', fontWeight:600, fontFamily:'inherit', transition:'all 0.18s', whiteSpace:'nowrap' }}
      onMouseEnter={e=>{e.currentTarget.style.background=C.amber;e.currentTarget.style.color='white'}}
      onMouseLeave={e=>{e.currentTarget.style.background=C.amberDim;e.currentTarget.style.color=C.amber}}>
      + Agregar
    </button>
  )
}

const AgotadoTag = () => (
  <span style={{ padding:'6px 12px', borderRadius:'999px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', color:'#F87171', fontSize:'12px', fontWeight:700 }}>Agotado</span>
)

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

  return (
    <div style={{ borderRadius:'20px', overflow:'hidden', background:C.surface, border:`1px solid ${C.border}`, transition:'all 0.22s', cursor:'default', display:'flex', flexDirection:'column', opacity: item.agotado ? 0.6 : 1 }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(196,125,59,0.25)';e.currentTarget.style.transform='translateY(-3px)'}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.transform='translateY(0)'}}>
      <div style={{ position:'relative', height:'190px', overflow:'hidden', flexShrink:0, background:C.faint, backgroundImage:`url(${oikosWatermark})`, backgroundRepeat:'repeat', backgroundSize:'110px 50px', backgroundPosition:'center' }}>
        <img src={item.image} alt={item.name} loading="lazy" decoding="async" style={{ width:'100%', height:'100%', objectFit:'contain', objectPosition:'center' }} />
      </div>
      <div style={{ padding:'20px', display:'flex', flexDirection:'column', flex:1 }}>
        <p className="serif" style={{ fontSize:'16px', fontWeight:700, color:C.text, marginBottom:'6px' }}>{item.name}</p>
        <p style={{ fontSize:'13px', color:C.muted, lineHeight:1.55, marginBottom:'20px', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden', flex:1 }}>{item.description}</p>

        {item.price.kind === 'single' && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontSize:'17px', fontWeight:800, color:C.amber }}>{fmt(item.price.price)}</span>
            {action(item.id, ()=>onAdd(item))}
          </div>
        )}

        {item.price.kind === 'x2' && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontSize:'17px', fontWeight:800, color:C.amber }}>{fmt(item.price.price)} <span style={{ fontSize:'12px', fontWeight:600, color:C.muted }}>x2</span></span>
            {action(item.id, ()=>onAdd(item))}
          </div>
        )}

        {item.price.kind === 'unset' && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontSize:'13px', fontWeight:600, color:C.muted, fontStyle:'italic' }}>Precio a consultar</span>
            {item.agotado && <AgotadoTag />}
          </div>
        )}

        {item.price.kind === 'variant' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
            {(['individual','grande'] as const).map(variant => {
              const price = variant === 'individual' ? (item.price as { individual:number }).individual : (item.price as { grande:number }).grande
              const cartId = `${item.id}:${variant}`
              return (
                <div key={variant} style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <span style={{ fontSize:'13px', color:C.muted }}>
                    {variant === 'individual' ? 'Individual' : 'Grande'} · <b style={{ color:C.amber, fontSize:'14px' }}>{fmt(price)}</b>
                  </span>
                  {action(cartId, ()=>onAdd(item, variant), true)}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
