import type { ReactNode } from 'react'
import { C } from '@/theme'
import { fmt } from '@/lib/site'
import type { MenuItem, CartItem } from '@/data/carta'

// ─── Fila de carta ────────────────────────────────────────────────────────────
function QtyStepper({ qty, name, onDec, onInc }: { qty: number; name: string; onDec: () => void; onInc: () => void }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'6px', flexShrink:0 }}>
      <button onClick={onDec} className="add-btn" aria-label={`Quitar un ${name}`}>−</button>
      <span className="num" style={{ minWidth:'18px', textAlign:'center', fontWeight:700 }}>{qty}</span>
      <button onClick={onInc} className="add-btn" aria-label={`Agregar otro ${name}`}>+</button>
    </div>
  )
}

const AgotadoTag = () => (
  <span style={{ flexShrink:0, fontSize:'14px', fontWeight:700, color:C.red }}>Agotado</span>
)

// "Nombre ········ $precio [+]"
function PriceLine({ label, price, children }: { label: ReactNode; price: ReactNode; children?: ReactNode }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'10px', minHeight:'34px' }}>
      <div style={{ display:'flex', alignItems:'baseline', gap:'10px', flex:1, minWidth:0 }}>
        {label}
        <span className="menu-leader" aria-hidden="true" />
        <span className="num" style={{ fontSize:'17px', fontWeight:700, color:C.text, whiteSpace:'nowrap' }}>{price}</span>
      </div>
      {children}
    </div>
  )
}

export default function MenuRow({ item, cart, onAdd, onQty, onZoom }: {
  item: MenuItem; cart: CartItem[]
  onAdd: (item: MenuItem, variant?: 'individual'|'grande') => void
  onQty: (cartId: string, d: number) => void
  onZoom: (item: MenuItem) => void
}) {
  const action = (cartId: string, label: string, onClick: () => void) => {
    if (item.agotado) return <AgotadoTag />
    const inCart = cart.find(c => c.cartId === cartId)
    return inCart
      ? <QtyStepper qty={inCart.qty} name={label} onDec={()=>onQty(cartId,-1)} onInc={()=>onQty(cartId,1)} />
      : <button onClick={onClick} className="add-btn" aria-label={`Agregar ${label} al pedido`}>+</button>
  }
  const p = item.price
  const name = <h3 className="serif" style={{ fontSize:'20px', fontWeight:700, lineHeight:1.2, color:C.text }}>{item.name}</h3>

  return (
    <article className="menu-row" style={{ opacity: item.agotado ? 0.55 : 1 }}>
      <button className="menu-thumb" onClick={() => onZoom(item)} aria-label={`Ver foto de ${item.name}`}>
        <img src={item.image} alt="" loading="lazy" decoding="async" />
      </button>

      <div style={{ minWidth:0 }}>
        {(p.kind === 'single' || p.kind === 'x2')
          ? <PriceLine label={name} price={<>{fmt(p.price)}{p.kind === 'x2' && <span style={{ fontSize:'14px', fontWeight:500, color:C.muted }}> por 2</span>}</>}>
              {action(item.id, item.name, () => onAdd(item))}
            </PriceLine>
          : name}

        <p style={{ fontSize:'15px', color:C.muted, lineHeight:1.5, marginTop:'2px', maxWidth:'60ch' }}>{item.description}</p>

        {p.kind === 'unset' && (
          <p style={{ marginTop:'6px', fontSize:'15px', color:C.muted, fontStyle:'italic' }}>Precio en el local{item.agotado && <> · <AgotadoTag /></>}</p>
        )}

        {p.kind === 'variant' && (
          <div style={{ marginTop:'6px', maxWidth:'340px' }}>
            {(['individual','grande'] as const).map(variant => {
              const label = variant === 'individual' ? 'Individual' : 'Grande'
              return (
                <PriceLine key={variant} label={<span style={{ fontSize:'16px', color:C.muted }}>{label}</span>} price={fmt(variant === 'individual' ? p.individual : p.grande)}>
                  {action(`${item.id}:${variant}`, `${item.name} ${label.toLowerCase()}`, () => onAdd(item, variant))}
                </PriceLine>
              )
            })}
          </div>
        )}
      </div>
    </article>
  )
}
