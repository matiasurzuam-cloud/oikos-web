import { useState } from 'react'
import { C } from '@/theme'
import { fmt, whatsappUrl, ADDRESS } from '@/lib/site'
import type { CartItem } from '@/data/carta'
import { Label, Divider, inputStyle, onFieldFocus, onFieldBlur, WhatsAppIcon } from '@/components/ui'

const DELIVERY_FEE = 1500

// ─── Cart Drawer ──────────────────────────────────────────────────────────────
export default function CartDrawer({ cart, onClose, onQty, onRemove }: {
  cart: CartItem[]; onClose: () => void
  onQty: (cartId: string, d: number) => void; onRemove: (cartId: string) => void
}) {
  const [mode, setMode] = useState<'pickup'|'delivery'>('pickup')
  const [name, setName] = useState(''), [addr, setAddr] = useState(''), [notes, setNotes] = useState('')
  const sub = cart.reduce((s,i) => s+i.unitPrice*i.qty, 0)
  const total = sub + (mode==='delivery' ? DELIVERY_FEE : 0)

  const sendWA = () => {
    const lines = cart.map(i => `• ${i.qty}× ${i.name} — ${fmt(i.unitPrice*i.qty)}`).join('\n')
    const msg = `¡Hola OIKO'S! 🛒\n\n*Cliente:* ${name}\n\n*Pedido:*\n${lines}\n\n*Entrega:* ${mode==='pickup' ? `📍 Retiro en ${ADDRESS}` : `🛵 Delivery: ${addr}`}\n\n*TOTAL:* ${fmt(total)}${notes?`\n\n*Notas:* ${notes}`:''}`
    window.open(whatsappUrl(msg), '_blank')
  }

  return (
    <div style={{ position:'fixed', inset:0, zIndex:50, display:'flex', justifyContent:'flex-end' }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(35,32,28,0.55)', backdropFilter:'blur(4px)' }} onClick={onClose} />
      <div style={{ position:'relative', width:'100%', maxWidth:'400px', display:'flex', flexDirection:'column', background:C.surface, borderLeft:`1px solid ${C.border}` }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'24px', borderBottom:`1px solid ${C.border}` }}>
          <div>
            <p className="serif" style={{ fontSize:'24px', fontWeight:800, color:C.text }}>Tu pedido</p>
            {cart.length>0 && <p style={{ fontSize:'12px', color:C.accent, marginTop:'2px' }}>{cart.reduce((s,i)=>s+i.qty,0)} ítem(s) seleccionado(s)</p>}
          </div>
          <button onClick={onClose} aria-label="Cerrar" style={{ width:'36px', height:'36px', borderRadius:'50%', background:C.faint, border:'none', cursor:'pointer', color:C.muted, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {cart.length===0 ? (
          <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'12px', color:C.muted }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.98-1.68L21 6H6"/></svg>
            <p style={{ fontSize:'14px' }}>Tu carrito está vacío</p>
          </div>
        ) : (
          <>
            <div style={{ flex:1, overflowY:'auto', padding:'24px', display:'flex', flexDirection:'column', gap:'20px' }}>
              {/* Items */}
              <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
                {cart.map(item => (
                  <div key={item.cartId} style={{ display:'flex', gap:'12px', alignItems:'flex-start' }}>
                    <img src={item.image} alt={item.name} loading="lazy" decoding="async" width={60} height={60} style={{ width:'60px', height:'60px', borderRadius:'12px', objectFit:'cover', background:C.faint, flexShrink:0 }} />
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:'13px', fontWeight:600, color:C.text, lineHeight:1.3 }}>{item.name}</p>
                      <p style={{ fontSize:'13px', fontWeight:700, color:C.accent, marginTop:'4px' }}>{fmt(item.unitPrice)}</p>
                      <div style={{ display:'flex', alignItems:'center', gap:'8px', marginTop:'10px' }}>
                        <button onClick={() => onQty(item.cartId,-1)} aria-label="Quitar uno" style={{ width:'28px', height:'28px', borderRadius:'50%', background:C.faint, border:`1px solid ${C.border}`, color:C.text, cursor:'pointer', fontSize:'14px', fontWeight:700 }}>−</button>
                        <span style={{ width:'20px', textAlign:'center', fontSize:'13px', fontWeight:700, color:C.text }}>{item.qty}</span>
                        <button onClick={() => onQty(item.cartId,1)} aria-label="Agregar uno" style={{ width:'28px', height:'28px', borderRadius:'50%', background:C.amberDim, border:`1px solid rgba(122,31,43,0.25)`, color:C.accent, cursor:'pointer', fontSize:'14px', fontWeight:700 }}>+</button>
                        <button onClick={() => onRemove(item.cartId)} aria-label="Eliminar" style={{ marginLeft:'auto', background:'none', border:'none', cursor:'pointer', color:C.red, opacity:0.6 }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Divider />

              {/* Delivery */}
              <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                <Label>Tipo de entrega</Label>
                {(['pickup','delivery'] as const).map(opt => (
                  <label key={opt} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'12px 16px', borderRadius:'12px', cursor:'pointer', background: mode===opt ? C.amberDim : C.faint, border:`1px solid ${mode===opt ? 'rgba(122,31,43,0.3)' : C.border}`, transition:'all 0.2s' }}>
                    <div style={{ width:'16px', height:'16px', borderRadius:'50%', border:`2px solid ${mode===opt?C.accent:'rgba(255,236,214,0.3)'}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      {mode===opt && <div style={{ width:'7px', height:'7px', borderRadius:'50%', background:C.accent }} />}
                    </div>
                    <input type="radio" name="del" checked={mode===opt} onChange={() => setMode(opt)} style={{ display:'none' }} />
                    <div>
                      <p style={{ fontSize:'13px', fontWeight:600, color:C.text }}>{opt==='pickup' ? '📍 Retiro en Local' : '🛵 Delivery en Molina'}</p>
                      <p style={{ fontSize:'12px', color:C.muted, marginTop:'2px' }}>{opt==='pickup' ? `${ADDRESS} — Sin costo` : `+${fmt(DELIVERY_FEE)}`}</p>
                    </div>
                  </label>
                ))}
              </div>

              <Divider />

              {/* Form */}
              <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
                <Label>Tus datos</Label>
                <input placeholder="Tu nombre" value={name} onChange={e=>setName(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
                {mode==='delivery' && <input placeholder="Dirección de entrega" value={addr} onChange={e=>setAddr(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />}
                <textarea placeholder="Notas para la cocina (opcional)" value={notes} onChange={e=>setNotes(e.target.value)} rows={2} style={{ ...inputStyle, resize:'none' }} onFocus={onFieldFocus} onBlur={onFieldBlur} />
              </div>
            </div>

            {/* Footer */}
            <div style={{ padding:'20px 24px', borderTop:`1px solid ${C.border}`, background:C.bg }}>
              <div style={{ display:'flex', flexDirection:'column', gap:'6px', marginBottom:'16px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', color:C.muted }}>
                  <span>Subtotal</span><span>{fmt(sub)}</span>
                </div>
                {mode==='delivery' && <div style={{ display:'flex', justifyContent:'space-between', fontSize:'13px', color:C.muted }}><span>Envío</span><span>{fmt(DELIVERY_FEE)}</span></div>}
                <Divider />
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'16px', fontWeight:700 }}>
                  <span className="serif" style={{ color:C.text }}>Total</span>
                  <span style={{ color:C.accent }}>{fmt(total)}</span>
                </div>
              </div>
              <button onClick={sendWA} disabled={!name.trim()||(mode==='delivery'&&!addr.trim())}
                style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px', padding:'14px', borderRadius:'14px', background:'#25D366', color:'white', fontWeight:700, fontSize:'14px', border:'none', cursor:'pointer', fontFamily:'inherit', opacity: (!name.trim()||(mode==='delivery'&&!addr.trim())) ? 0.35 : 1, transition:'opacity 0.2s' }}>
                <WhatsAppIcon />
                Enviar Pedido por WhatsApp
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
