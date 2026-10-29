import { useState, useEffect } from 'react'
import { C } from '@/theme'
import { fmt } from '@/lib/site'
import { account, tablesDB, isAppwriteConfigured, isCartaConfigured, APPWRITE_DATABASE_ID, APPWRITE_COLLECTION_ID, PLATO_DEL_DIA_ROW_IDS, PROMO_PIZZA_DEL_MES_ROW_ID, saveCartaOverride } from '@/lib/appwrite'
import { CARTA, CATS, type RawMenuItem, type CartaOverride, type CartaOverrides } from '@/data/carta'
import type { PlatoDelDiaRow } from '@/components/Promos'
import { Label, Divider, inputStyle, onFieldFocus, onFieldBlur } from '@/components/ui'

// Editor individual de una fila de promo (un plato del día o la pizza del mes).
// Carga y guarda su propia fila en Appwrite de forma independiente.
function PromoRowEditor({ rowId, title, defaultOpen }: { rowId: string; title: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen))
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [precio, setPrecio] = useState('')
  const [activo, setActivo] = useState(false)
  const [saveState, setSaveState] = useState<'idle'|'saving'|'saved'|'error'>('idle')
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    tablesDB.getRow<PlatoDelDiaRow>({ databaseId: APPWRITE_DATABASE_ID, tableId: APPWRITE_COLLECTION_ID, rowId })
      .then(row => {
        setNombre(row.nombre ?? ''); setDescripcion(row.descripcion ?? ''); setPrecio(row.precio ?? '')
        setActivo(Boolean(row.activo))
        if (row.activo) setOpen(true)
      })
      .catch(() => { /* no hay fila todavía — se crea al guardar por primera vez */ })
  }, [rowId])

  const handleSave = async () => {
    setSaveState('saving'); setSaveError('')
    try {
      await tablesDB.upsertRow<PlatoDelDiaRow>({ databaseId: APPWRITE_DATABASE_ID, tableId: APPWRITE_COLLECTION_ID, rowId, data: { nombre, descripcion, precio, activo } })
      setSaveState('saved')
      setTimeout(() => setSaveState('idle'), 2500)
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e))
      setSaveState('error')
    }
  }

  return (
    <div style={{ borderRadius:'16px', border:`1px solid ${C.border}`, overflow:'hidden' }}>
      <button onClick={() => setOpen(o => !o)} style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px', padding:'14px 16px', background: activo ? C.amberDim : 'transparent', border:'none', cursor:'pointer', fontFamily:'inherit' }}>
        <span style={{ display:'flex', alignItems:'center', gap:'10px', minWidth:0 }}>
          <span style={{ width:'8px', height:'8px', borderRadius:'50%', background: activo ? '#34D399' : C.faint, flexShrink:0 }} />
          <span style={{ fontSize:'13px', fontWeight:700, color:C.text }}>{title}</span>
          {nombre.trim() && <span style={{ fontSize:'12px', color:C.muted, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>· {nombre}</span>}
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2" style={{ flexShrink:0, transform: open ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }}><polyline points="6 9 12 15 18 9"/></svg>
      </button>

      {open && (
        <div style={{ padding:'16px', display:'flex', flexDirection:'column', gap:'14px', borderTop:`1px solid ${C.border}` }}>
          <label style={{ display:'flex', alignItems:'center', gap:'12px', padding:'12px 16px', borderRadius:'12px', cursor:'pointer', background: activo ? C.amberDim : C.faint, border:`1px solid ${activo ? 'rgba(196,125,59,0.3)' : C.border}` }}>
            <input type="checkbox" checked={activo} onChange={e=>setActivo(e.target.checked)} style={{ width:'16px', height:'16px', accentColor:C.amber }} />
            <span style={{ fontSize:'13px', fontWeight:600, color:C.text }}>Mostrar esta tarjeta en el inicio</span>
          </label>

          <div>
            <Label>Nombre</Label>
            <input placeholder="Ej: Cazuela de Vacuno" value={nombre} onChange={e=>setNombre(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </div>
          <div>
            <Label>Descripción</Label>
            <textarea placeholder="Breve descripción (1-2 líneas)" value={descripcion} onChange={e=>setDescripcion(e.target.value)} rows={2} style={{ ...inputStyle, resize:'none' }} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </div>
          <div>
            <Label>Precio (opcional)</Label>
            <input placeholder="Ej: $7.200" value={precio} onChange={e=>setPrecio(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </div>

          <button onClick={handleSave} disabled={saveState==='saving' || !nombre.trim()}
            style={{ padding:'12px', borderRadius:'12px', background:C.amber, color:'white', fontWeight:700, fontSize:'13px', border:'none', cursor:'pointer', fontFamily:'inherit', opacity: (saveState==='saving' || !nombre.trim()) ? 0.4 : 1, transition:'opacity 0.2s' }}>
            {saveState==='saving' ? 'Guardando…' : 'Guardar cambios'}
          </button>
          {saveState==='saved' && <p style={{ fontSize:'12px', color:'#34D399', textAlign:'center' }}>Guardado ✓ — ya está visible para todos los visitantes.</p>}
          {saveState==='error' && <p style={{ fontSize:'12px', color:'#F87171', textAlign:'center' }}>No se pudo guardar: {saveError || 'error desconocido'}</p>}
        </div>
      )}
    </div>
  )
}

// ─── Editor de carta (precios + agotado) ──────────────────────────────────────
const PRICE_FIELDS = (item: RawMenuItem): { key: keyof CartaOverride; label: string; base: number | null | undefined }[] => {
  if (item.precioIndividual != null && item.precioGrande != null) {
    return [{ key:'precioIndividual', label:'Individual', base:item.precioIndividual }, { key:'precioGrande', label:'Grande', base:item.precioGrande }]
  }
  if (item.precioX2 != null) return [{ key:'precioX2', label:'Precio x2', base:item.precioX2 }]
  return [{ key:'precio', label:'Precio', base:item.precio }]
}

function CartaItemEditor({ item, override, onSaved }: { item: RawMenuItem; override?: CartaOverride; onSaved: (o: CartaOverride) => void }) {
  const fields = PRICE_FIELDS(item)
  const initial = () => Object.fromEntries(fields.map(f => [f.key, String((override?.[f.key] as number | null | undefined) ?? f.base ?? '')]))
  const [prices, setPrices] = useState<Record<string, string>>(initial)
  const [agotado, setAgotado] = useState(Boolean(override?.agotado))
  const [saveState, setSaveState] = useState<'idle'|'saving'|'saved'|'error'>('idle')

  const handleSave = async () => {
    setSaveState('saving')
    const data: CartaOverride = { agotado }
    for (const f of fields) {
      const n = parseInt(prices[f.key].replace(/\D/g, ''), 10)
      ;(data as Record<string, unknown>)[f.key] = Number.isFinite(n) && n !== f.base ? n : null
    }
    try {
      await saveCartaOverride(item.id, data)
      onSaved(data)
      setSaveState('saved')
      setTimeout(() => setSaveState('idle'), 2000)
    } catch {
      setSaveState('error')
    }
  }

  return (
    <div style={{ padding:'14px 16px', borderRadius:'14px', border:`1px solid ${C.border}`, display:'flex', flexDirection:'column', gap:'10px', background: agotado ? 'rgba(239,68,68,0.05)' : 'transparent' }}>
      <p style={{ fontSize:'13px', fontWeight:700, color:C.text }}>{item.nombre}</p>
      <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
        {fields.map(f => (
          <label key={f.key} style={{ flex:'1 1 110px', display:'flex', flexDirection:'column', gap:'4px' }}>
            <span style={{ fontSize:'11px', color:C.muted }}>{f.label}{f.base != null && ` (orig. ${fmt(f.base)})`}</span>
            <input inputMode="numeric" value={prices[f.key]} onChange={e=>setPrices(p => ({ ...p, [f.key]: e.target.value }))} style={{ ...inputStyle, padding:'9px 12px', fontSize:'13px' }} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          </label>
        ))}
      </div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'10px' }}>
        <label style={{ display:'flex', alignItems:'center', gap:'8px', cursor:'pointer', fontSize:'12px', color:C.text }}>
          <input type="checkbox" checked={agotado} onChange={e=>setAgotado(e.target.checked)} style={{ accentColor:'#F87171' }} />
          Agotado
        </label>
        <button onClick={handleSave} disabled={saveState==='saving'} style={{ padding:'8px 16px', borderRadius:'10px', background:C.amber, color:'white', fontWeight:700, fontSize:'12px', border:'none', cursor:'pointer', fontFamily:'inherit', opacity: saveState==='saving' ? 0.4 : 1 }}>
          {saveState==='saving' ? 'Guardando…' : saveState==='saved' ? 'Guardado ✓' : saveState==='error' ? 'Error — reintentar' : 'Guardar'}
        </button>
      </div>
    </div>
  )
}

function CartaEditor({ overrides, onChange }: { overrides: CartaOverrides; onChange: (id: string, o: CartaOverride) => void }) {
  const [cat, setCat] = useState(CATS[0].key)
  const items = CARTA.find(c => c.slug === cat)?.items ?? []
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
      <select value={cat} onChange={e=>setCat(e.target.value)} style={{ ...inputStyle, colorScheme:'dark' }}>
        {CATS.map(c => <option key={c.key} value={c.key}>{c.icon} {c.label}</option>)}
      </select>
      {items.map(item => (
        <CartaItemEditor key={item.id} item={item} override={overrides[item.id]} onSaved={o => onChange(item.id, o)} />
      ))}
    </div>
  )
}

// ─── Admin Drawer ─────────────────────────────────────────────────────────────
export default function AdminDrawer({ onClose, cartaOverrides, onCartaChange }: {
  onClose: () => void
  cartaOverrides: CartaOverrides
  onCartaChange: (id: string, o: CartaOverride) => void
}) {
  const [status, setStatus] = useState<'checking'|'login'|'edit'>('checking')
  const [tab, setTab] = useState<'promos'|'carta'>('promos')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  useEffect(() => {
    if (!isAppwriteConfigured) { setStatus('login'); return }
    account.get()
      .then(() => setStatus('edit'))
      .catch(() => setStatus('login'))
  }, [])

  const handleLogin = async () => {
    setAuthError(''); setLoggingIn(true)
    try {
      await account.createEmailPasswordSession({ email, password })
      setStatus('edit')
    } catch {
      setAuthError('Correo o contraseña incorrectos.')
    } finally {
      setLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    try { await account.deleteSession({ sessionId: 'current' }) } catch { /* sesión ya cerrada */ }
    setEmail(''); setPassword(''); setStatus('login')
  }

  const tabStyle = (active: boolean) => ({ flex:1, padding:'10px', borderRadius:'10px', border:'none', cursor:'pointer', fontFamily:'inherit', fontSize:'13px', fontWeight:700, background: active ? C.amber : 'transparent', color: active ? 'white' : C.muted })

  return (
    <div style={{ position:'fixed', inset:0, zIndex:50, display:'flex', justifyContent:'flex-end' }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(7,6,10,0.75)', backdropFilter:'blur(12px)' }} onClick={onClose} />
      <div style={{ position:'relative', width:'100%', maxWidth:'420px', display:'flex', flexDirection:'column', background:C.surface, borderLeft:`1px solid ${C.border}` }}>

        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'24px', borderBottom:`1px solid ${C.border}` }}>
          <p className="serif" style={{ fontSize:'20px', fontWeight:700, color:C.text }}>Panel Admin</p>
          <button onClick={onClose} aria-label="Cerrar" style={{ width:'36px', height:'36px', borderRadius:'50%', background:C.faint, border:'none', cursor:'pointer', color:C.muted, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:'24px', display:'flex', flexDirection:'column', gap:'16px' }}>

          {!isAppwriteConfigured && (
            <div style={{ padding:'14px 16px', borderRadius:'12px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
              <p style={{ fontSize:'13px', color:'#F87171', lineHeight:1.5 }}>
                Appwrite no está configurado todavía. Agrega <code>VITE_APPWRITE_ENDPOINT</code>, <code>VITE_APPWRITE_PROJECT_ID</code>, <code>VITE_APPWRITE_DATABASE_ID</code> y <code>VITE_APPWRITE_COLLECTION_ID</code> en tu archivo <code>.env</code> (mira <code>.env.example</code>) y reinicia el servidor.
              </p>
            </div>
          )}

          {status==='checking' && <p style={{ fontSize:'13px', color:C.muted }}>Verificando sesión…</p>}

          {status==='login' && isAppwriteConfigured && (
            <form onSubmit={e=>{ e.preventDefault(); handleLogin() }} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              <Label>Iniciar sesión</Label>
              <input type="email" placeholder="Correo" value={email} onChange={e=>setEmail(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} autoComplete="username" />
              <input type="password" placeholder="Contraseña" value={password} onChange={e=>setPassword(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} autoComplete="current-password" />
              {authError && <p style={{ fontSize:'12px', color:'#F87171' }}>{authError}</p>}
              <button type="submit" disabled={loggingIn || !email.trim() || !password.trim()}
                style={{ padding:'13px', borderRadius:'14px', background:C.amber, color:'white', fontWeight:700, fontSize:'14px', border:'none', cursor:'pointer', fontFamily:'inherit', opacity: (loggingIn || !email.trim() || !password.trim()) ? 0.4 : 1, transition:'opacity 0.2s' }}>
                {loggingIn ? 'Ingresando…' : 'Iniciar sesión'}
              </button>
            </form>
          )}

          {status==='edit' && (
            <>
              <div style={{ display:'flex', gap:'4px', padding:'4px', borderRadius:'14px', background:C.faint }}>
                <button onClick={()=>setTab('promos')} style={tabStyle(tab==='promos')}>Promos</button>
                <button onClick={()=>setTab('carta')} style={tabStyle(tab==='carta')}>Carta</button>
              </div>

              {tab==='promos' && (
                <>
                  <Label>Platos del Día (hasta 6)</Label>
                  <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                    {PLATO_DEL_DIA_ROW_IDS.map((rowId, i) => (
                      <PromoRowEditor key={rowId} rowId={rowId} title={`Plato ${i + 1}`} />
                    ))}
                  </div>

                  <Divider />

                  <Label>Promo Pizza del Mes</Label>
                  <PromoRowEditor rowId={PROMO_PIZZA_DEL_MES_ROW_ID} title="Pizza del Mes" defaultOpen />
                </>
              )}

              {tab==='carta' && (isCartaConfigured
                ? <CartaEditor overrides={cartaOverrides} onChange={onCartaChange} />
                : <p style={{ fontSize:'13px', color:'#F87171', lineHeight:1.5 }}>Falta crear la tabla de carta en Appwrite y agregar <code>VITE_APPWRITE_CARTA_TABLE_ID</code> (mira <code>.env.example</code>).</p>
              )}

              <Divider />
              <button onClick={handleLogout} style={{ padding:'12px', borderRadius:'14px', background:'none', color:C.muted, fontWeight:600, fontSize:'13px', border:`1px solid ${C.border}`, cursor:'pointer', fontFamily:'inherit' }}>
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
