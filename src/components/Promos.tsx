import type { Models } from 'appwrite'
import oikosWatermark from '@/imports/oikos-logo-watermark.png'
import { C } from '@/theme'

// ─── Promos (Plato del Día / Pizza del Mes) ───────────────────────────────────
export interface PlatoDelDia { activo: boolean; nombre: string; descripcion: string; precio: string }
export interface PlatoDelDiaRow extends Models.Row, PlatoDelDia {}

export const EMPTY_PROMO: PlatoDelDia = { activo: false, nombre: '', descripcion: '', precio: '' }

// Tarjeta destacada única (usada por la Pizza del Mes): glow + cinta + shimmer.
export function PromoCard({ promo, emoji, title, subtitle, ribbon }: {
  promo: PlatoDelDia; emoji: string; title: string; subtitle: string; ribbon: string
}) {
  if (!promo.activo || !promo.nombre.trim()) return null
  return (
    <div className="plato-glow plato-float" style={{
      position: 'relative',
      borderRadius: '26px',
      padding: '2px',
      overflow: 'hidden',
      background: `linear-gradient(135deg, ${C.amber}, rgba(196,125,59,0.15) 45%, ${C.amber})`,
    }}>
      <div style={{ position:'absolute', top:'20px', right:'-38px', transform:'rotate(45deg)', background:C.red, color:'white', fontSize:'10px', fontWeight:800, letterSpacing:'0.14em', padding:'5px 44px', zIndex:2, boxShadow:'0 4px 10px rgba(0,0,0,0.35)' }}>{ribbon}</div>

      <div style={{ position:'relative', borderRadius:'24px', padding:'30px', overflow:'hidden', background:'linear-gradient(165deg, #221A10 0%, #14110C 60%, #100D08 100%)' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:`url(${oikosWatermark})`, backgroundRepeat:'repeat', backgroundSize:'100px 46px', opacity:0.15, mixBlendMode:'soft-light', pointerEvents:'none' }} />
        <div className="plato-shimmer" />

        <div style={{ position:'relative' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'14px', marginBottom:'20px' }}>
            <div className="plato-pulse-ring" style={{ width:'52px', height:'52px', borderRadius:'16px', background:`linear-gradient(135deg, ${C.amber}, #8A5A2A)`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 2v7c0 1.1.9 2 2 2h1a2 2 0 0 0 2-2V2" /><path d="M7 2v20" />
                <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
              </svg>
            </div>
            <div>
              <p style={{ fontSize:'13px', fontWeight:800, letterSpacing:'0.12em', textTransform:'uppercase', color:C.amber, lineHeight:1.3 }}>{emoji} {title}</p>
              <p style={{ fontSize:'11px', color:C.muted }}>{subtitle}</p>
            </div>
          </div>

          <p className="serif" style={{ fontSize:'30px', fontWeight:800, color:'white', marginBottom:'10px', lineHeight:1.08 }}>{promo.nombre}</p>
          <p style={{ fontSize:'14px', lineHeight:1.6, color:'rgba(237,233,224,0.68)', marginBottom: promo.precio.trim() ? '22px' : 0 }}>{promo.descripcion}</p>

          {promo.precio.trim() && (
            <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
              <span style={{ height:'1px', flex:1, background:'linear-gradient(to right, rgba(196,125,59,0.5), transparent)' }} />
              <span style={{ display:'inline-flex', alignItems:'center', padding:'9px 20px', borderRadius:'999px', background:`linear-gradient(135deg, ${C.amber}, #8A5A2A)`, color:'white', fontSize:'17px', fontWeight:800, boxShadow:'0 8px 20px rgba(196,125,59,0.4)' }}>{promo.precio}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Lista compacta de hasta 6 platos del día, mostrados juntos (sin rotar).
export function PlatosDelDiaCard({ platos }: { platos: PlatoDelDia[] }) {
  const activos = platos.filter(p => p.activo && p.nombre.trim())
  if (activos.length === 0) return null
  return (
    <div style={{
      position: 'relative',
      borderRadius: '22px',
      overflow: 'hidden',
      background: C.surface,
      border: `1px solid ${C.border}`,
    }}>
      <div style={{ padding:'20px 22px 6px' }}>
        <p style={{ fontSize:'12px', fontWeight:800, letterSpacing:'0.12em', textTransform:'uppercase', color:C.amber }}>🍽 Platos del Día</p>
      </div>
      <div style={{ padding:'8px 22px 18px', display:'flex', flexDirection:'column' }}>
        {activos.map((p, i) => (
          <div key={p.nombre + i} style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'12px', padding:'12px 0', borderTop: i>0 ? `1px solid ${C.border}` : 'none' }}>
            <div style={{ minWidth:0 }}>
              <p className="serif" style={{ fontSize:'15px', fontWeight:700, color:C.text, lineHeight:1.25 }}>{p.nombre}</p>
              {p.descripcion.trim() && <p style={{ fontSize:'12px', color:C.muted, marginTop:'4px', lineHeight:1.4 }}>{p.descripcion}</p>}
            </div>
            {p.precio.trim() && <span style={{ flexShrink:0, fontSize:'13px', fontWeight:800, color:C.amber }}>{p.precio}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
