import logo from '@/imports/oikos-logo-white.webp'
import { C } from '@/theme'
import { fmt } from '@/lib/site'
import type { MenuItem, CartItem } from '@/data/carta'
import { flyToCart } from '@/components/Effects'

// Platos que todavía no tienen foto propia (menu.json apunta a esta imagen)
export const SIN_FOTO = '/images/carta/sin-foto.webp'

function QtyStepper({ qty, name, onDec, onInc }: { qty: number; name: string; onDec: () => void; onInc: () => void }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'6px', flexShrink:0 }}>
      <button onClick={onDec} className="add-btn" aria-label={`Quitar un ${name}`}>−</button>
      <span className="num" style={{ minWidth:'18px', textAlign:'center', fontWeight:700 }}>{qty}</span>
      <button onClick={onInc} className="add-btn" aria-label={`Agregar otro ${name}`}>+</button>
    </div>
  )
}

const AgotadoTag = () => <span style={{ flexShrink:0, fontSize:'14px', fontWeight:700, color:C.red }}>Agotado</span>

// ─── Tarjeta de plato: foto amplia arriba (a la izquierda en celular), nombre, descripción y precio ──
export default function MenuCard({ item, cart, onAdd, onQty, onZoom }: {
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
      : <button onClick={e => { flyToCart(e.currentTarget.closest<HTMLElement>('.dish')); onClick() }} className="add-btn" aria-label={`Agregar ${label} al pedido`}>+</button>
  }
  const p = item.price
  const sinFoto = item.image === SIN_FOTO

  return (
    <article className="dish" style={{ opacity: item.agotado ? 0.55 : 1 }}>
      {sinFoto ? (
        <div className="dish__img dish__img--empty" aria-hidden="true">
          <img src={logo} alt="" loading="lazy" decoding="async" />
        </div>
      ) : (
        <button className="dish__img" onClick={() => onZoom(item)} aria-label={`Ver foto de ${item.name}`}>
          <img src={item.image} alt="" loading="lazy" decoding="async" />
        </button>
      )}

      <div className="dish__body">
        <h4 className="serif dish__name">{item.name}</h4>
        {item.description && <p className="dish__desc">{item.description}</p>}

        <div className="dish__prices">
          {(p.kind === 'single' || p.kind === 'x2') && (
            <div className="dish__price-row">
              <span className="num dish__price">{fmt(p.price)}{p.kind === 'x2' && <span style={{ fontSize:'14px', fontWeight:500, color:C.muted }}> por 2</span>}</span>
              {action(item.id, item.name, () => onAdd(item))}
            </div>
          )}

          {p.kind === 'unset' && (
            <p style={{ fontSize:'15px', color:C.muted, fontStyle:'italic' }}>Precio en el local{item.agotado && <> · <AgotadoTag /></>}</p>
          )}

          {p.kind === 'variant' && (['individual','grande'] as const).map(variant => {
            const label = variant === 'individual' ? 'Individual' : 'Grande'
            return (
              <div key={variant} className="dish__price-row">
                <span style={{ display:'flex', alignItems:'baseline', gap:'8px', minWidth:0 }}>
                  <span style={{ fontSize:'14px', color:C.muted }}>{label}</span>
                  <span className="num dish__price">{fmt(variant === 'individual' ? p.individual : p.grande)}</span>
                </span>
                {action(`${item.id}:${variant}`, `${item.name} ${label.toLowerCase()}`, () => onAdd(item, variant))}
              </div>
            )
          })}
        </div>
      </div>
    </article>
  )
}
