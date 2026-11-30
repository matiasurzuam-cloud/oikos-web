import { useState, useEffect } from 'react'
import { C } from '@/theme'
import { fmt, verPrecio } from '@/lib/site'
import { account, tablesDB, isAppwriteConfigured, isCartaConfigured, APPWRITE_DATABASE_ID, APPWRITE_COLLECTION_ID, PROMO_PIZZA_DEL_MES_ROW_ID, saveCartaOverride, fetchAlmuerzosHoy, fetchHistorialAlmuerzos, publicarAlmuerzo, quitarAlmuerzo } from '@/lib/appwrite'
import { CARTA, CATS, type RawMenuItem, type CartaOverride, type CartaOverrides } from '@/data/carta'
import type { PlatoDelDiaRow } from '@/components/Promos'
import { Label, Divider, inputStyle, onFieldFocus, onFieldBlur } from '@/components/ui'

// Editor individual de una fila de promo (un plato del día o la pizza del mes).
// Carga y guarda su propia fila en Appwrite de forma independiente.
function PromoRowEditor({ rowId, title, defaultOpen, onSaved }: { rowId: string; title: string; defaultOpen?: boolean; onSaved?: () => void }) {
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
      onSaved?.()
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
          <span style={{ width:'8px', height:'8px', borderRadius:'50%', background: activo ? '#2E7D4F' : C.faint, flexShrink:0 }} />
          <span style={{ fontSize:'13px', fontWeight:700, color:C.text }}>{title}</span>
          {nombre.trim() && <span style={{ fontSize:'12px', color:C.muted, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>· {nombre}</span>}
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2" style={{ flexShrink:0, transform: open ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }}><polyline points="6 9 12 15 18 9"/></svg>
      </button>

      {open && (
        <div style={{ padding:'16px', display:'flex', flexDirection:'column', gap:'14px', borderTop:`1px solid ${C.border}` }}>
          <label style={{ display:'flex', alignItems:'center', gap:'12px', padding:'12px 16px', borderRadius:'12px', cursor:'pointer', background: activo ? C.amberDim : C.faint, border:`1px solid ${activo ? 'rgba(122,31,43,0.3)' : C.border}` }}>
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
          {saveState==='saved' && <p style={{ fontSize:'12px', color:'#2E7D4F', textAlign:'center' }}>Guardado ✓ — ya está visible para todos los visitantes.</p>}
          {saveState==='error' && <p style={{ fontSize:'12px', color:C.red, textAlign:'center' }}>No se pudo guardar: {saveError || 'error desconocido'}</p>}
        </div>
      )}
    </div>
  )
}

// ─── Editor de carta (precios + agotado) ──────────────────────────────────────
// ─── Almuerzo de hoy ──────────────────────────────────────────────────────────
// Lo que el local usa cada mañana: publicar el plato del día (o reutilizar uno anterior).
// Lo publicado hoy se retira solo a medianoche.
const normalizar = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const fechaHoy = () => new Intl.DateTimeFormat('es-CL', { timeZone:'America/Santiago', weekday:'long', day:'numeric', month:'long' }).format(new Date())

function AlmuerzoEditor({ onChange }: { onChange: () => void }) {
  const [hoy, setHoy] = useState<PlatoDelDiaRow[]>([])
  const [historial, setHistorial] = useState<PlatoDelDiaRow[]>([])
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [precio, setPrecio] = useState('')
  const [buscar, setBuscar] = useState('')
  const [estado, setEstado] = useState<'idle'|'saving'|'error'>('idle')
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const cargar = () => Promise.all([fetchAlmuerzosHoy(), fetchHistorialAlmuerzos()])
    .then(([h, todos]) => { setHoy(h); setHistorial(todos) })

  useEffect(() => {
    cargar().catch(e => { setError(e instanceof Error ? e.message : String(e)); setEstado('error') })
  }, [])

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setEstado('saving'); setError(''); setAviso('')
    try {
      await fn()
      await cargar()
      onChange()
      setEstado('idle'); setAviso(ok)
      setTimeout(() => setAviso(''), 3000)
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e)); setEstado('error')
      return false
    }
  }

  const publicar = async () => {
    // Si el plato ya existe (mismo nombre), se reutiliza su fila en vez de crear otra
    const existente = historial.find(r => normalizar(r.nombre ?? '') === normalizar(nombre))
    const data = { nombre: nombre.trim(), descripcion: descripcion.trim(), precio: precio.trim() }
    if (await run(() => publicarAlmuerzo(data, existente?.$id), `${data.nombre} ya está en la pizarra.`)) {
      setNombre(''); setDescripcion(''); setPrecio('')
    }
  }

  const idsHoy = new Set(hoy.map(r => r.$id))
  const vistos = new Set<string>()
  const anteriores = historial.filter(r => {
    const k = normalizar(r.nombre ?? '')
    if (!k || idsHoy.has(r.$id) || vistos.has(k)) return false
    vistos.add(k)
    return !buscar.trim() || k.includes(normalizar(buscar))
  })
  const saving = estado === 'saving'

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
      <div>
        <p className="serif" style={{ fontSize:'20px', fontWeight:800, color:C.text }}>Almuerzo de hoy</p>
        <p style={{ fontSize:'13px', color:C.muted, marginTop:'2px' }}>{fechaHoy().replace(/^./, c => c.toUpperCase())}. Lo que publiques se retira solo a medianoche.</p>
      </div>

      {hoy.length > 0 ? (
        <ul style={{ display:'flex', flexDirection:'column', gap:'8px', listStyle:'none', padding:0, margin:0 }}>
          {hoy.map(r => (
            <li key={r.$id} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'12px 14px', borderRadius:'12px', background:C.amberDim, border:'1px solid rgba(122,31,43,0.25)' }}>
              <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:'#2E7D4F', flexShrink:0 }} aria-hidden="true" />
              <span style={{ flex:1, minWidth:0 }}>
                <span style={{ display:'block', fontSize:'14px', fontWeight:700, color:C.text }}>{r.nombre}</span>
                {r.precio && <span style={{ fontSize:'13px', color:C.muted }}>{verPrecio(r.precio)}</span>}
              </span>
              <button disabled={saving} onClick={() => run(() => quitarAlmuerzo(r.$id), `${r.nombre} se quitó de la pizarra.`)}
                style={{ padding:'7px 12px', borderRadius:'10px', background:C.surface, border:`1px solid ${C.border}`, color:C.text, fontSize:'13px', fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                Quitar
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ fontSize:'13px', color:C.muted, padding:'12px 14px', borderRadius:'12px', background:C.faint }}>Todavía no publicas nada hoy. La pizarra muestra el horario mientras tanto.</p>
      )}

      <form onSubmit={e => { e.preventDefault(); if (nombre.trim()) publicar() }} style={{ display:'flex', flexDirection:'column', gap:'10px', padding:'16px', borderRadius:'14px', border:`1px solid ${C.border}` }}>
        <Label>Publicar un plato</Label>
        <input aria-label="Nombre del plato" placeholder="Nombre, ej: Cazuela de vacuno" value={nombre} onChange={e=>setNombre(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
        <input aria-label="Descripción" placeholder="Descripción (opcional)" value={descripcion} onChange={e=>setDescripcion(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
        <input aria-label="Precio" placeholder="Precio, ej: 7200" inputMode="numeric" value={precio} onChange={e=>setPrecio(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
        <button type="submit" disabled={saving || !nombre.trim()}
          style={{ padding:'13px', borderRadius:'12px', background:C.amber, color:'white', fontWeight:700, fontSize:'14px', border:'none', cursor:'pointer', fontFamily:'inherit', opacity: (saving || !nombre.trim()) ? 0.4 : 1 }}>
          {saving ? 'Publicando…' : 'Publicar en la pizarra'}
        </button>
      </form>

      {aviso && <p role="status" style={{ fontSize:'13px', color:'#2E7D4F', textAlign:'center' }}>{aviso}</p>}
      {estado==='error' && <p role="alert" style={{ fontSize:'13px', color:C.red }}>No se pudo guardar: {error || 'error desconocido'}</p>}

      {(anteriores.length > 0 || buscar) && (
        <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
          <Label>Platos anteriores</Label>
          <p style={{ fontSize:'12px', color:C.muted, marginTop:'-4px' }}>Toca uno para copiarlo al formulario. Puedes cambiar el precio antes de publicarlo.</p>
          <input type="search" aria-label="Buscar plato anterior" placeholder="Buscar plato anterior" value={buscar} onChange={e=>setBuscar(e.target.value)} style={inputStyle} onFocus={onFieldFocus} onBlur={onFieldBlur} />
          {anteriores.slice(0, 20).map(r => (
            <button key={r.$id} onClick={() => { setNombre(r.nombre ?? ''); setDescripcion(r.descripcion ?? ''); setPrecio(r.precio ?? '') }}
              style={{ display:'flex', justifyContent:'space-between', gap:'12px', padding:'11px 14px', borderRadius:'10px', background:C.faint, border:`1px solid ${C.border}`, cursor:'pointer', fontFamily:'inherit', textAlign:'left' }}>
              <span style={{ fontSize:'14px', color:C.text }}>{r.nombre}</span>
              {r.precio && <span className="num" style={{ fontSize:'13px', color:C.muted, whiteSpace:'nowrap' }}>{verPrecio(r.precio)}</span>}
            </button>
          ))}
          {anteriores.length === 0 && <p style={{ fontSize:'13px', color:C.muted }}>No hay platos anteriores con ese nombre.</p>}
        </div>
      )}
    </div>
  )
}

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
          <input type="checkbox" checked={agotado} onChange={e=>setAgotado(e.target.checked)} style={{ accentColor:C.red }} />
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
      <select value={cat} onChange={e=>setCat(e.target.value)} style={{ ...inputStyle, colorScheme:'light' }}>
        {CATS.map(c => <option key={c.key} value={c.key}>{c.icon} {c.label}</option>)}
      </select>
      {items.map(item => (
        <CartaItemEditor key={item.id} item={item} override={overrides[item.id]} onSaved={o => onChange(item.id, o)} />
      ))}
    </div>
  )
}

// ─── Admin Drawer ─────────────────────────────────────────────────────────────
export default function AdminDrawer({ onClose, onPromosChange, cartaOverrides, onCartaChange }: {
  onClose: () => void
  onPromosChange: () => void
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
      <div style={{ position:'absolute', inset:0, background:'rgba(35,32,28,0.55)', backdropFilter:'blur(4px)' }} onClick={onClose} />
      <div style={{ position:'relative', width:'100%', maxWidth:'420px', display:'flex', flexDirection:'column', background:C.surface, borderLeft:`1px solid ${C.border}` }}>

        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'24px', borderBottom:`1px solid ${C.border}` }}>
          <p className="serif" style={{ fontSize:'24px', fontWeight:800, color:C.text }}>Panel admin</p>
          <button onClick={onClose} aria-label="Cerrar" style={{ width:'36px', height:'36px', borderRadius:'50%', background:C.faint, border:'none', cursor:'pointer', color:C.muted, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:'24px', display:'flex', flexDirection:'column', gap:'16px' }}>

          {!isAppwriteConfigured && (
            <div style={{ padding:'14px 16px', borderRadius:'12px', background:'rgba(179,38,30,0.06)', border:'1px solid rgba(179,38,30,0.25)' }}>
              <p style={{ fontSize:'13px', color:C.red, lineHeight:1.5 }}>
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
              {authError && <p style={{ fontSize:'12px', color:C.red }}>{authError}</p>}
              <button type="submit" disabled={loggingIn || !email.trim() || !password.trim()}
                style={{ padding:'13px', borderRadius:'14px', background:C.amber, color:'white', fontWeight:700, fontSize:'14px', border:'none', cursor:'pointer', fontFamily:'inherit', opacity: (loggingIn || !email.trim() || !password.trim()) ? 0.4 : 1, transition:'opacity 0.2s' }}>
                {loggingIn ? 'Ingresando…' : 'Iniciar sesión'}
              </button>
            </form>
          )}

          {status==='edit' && (
            <>
              <div style={{ display:'flex', gap:'4px', padding:'4px', borderRadius:'14px', background:C.faint }}>
                <button onClick={()=>setTab('promos')} style={tabStyle(tab==='promos')}>Almuerzo</button>
                <button onClick={()=>setTab('carta')} style={tabStyle(tab==='carta')}>Carta</button>
              </div>

              {tab==='promos' && (
                <>
                  <AlmuerzoEditor onChange={onPromosChange} />

                  <Divider />

                  <Label>Pizza del mes</Label>
                  <PromoRowEditor rowId={PROMO_PIZZA_DEL_MES_ROW_ID} title="Pizza del mes" onSaved={onPromosChange} />
                </>
              )}

              {tab==='carta' && (isCartaConfigured
                ? <CartaEditor overrides={cartaOverrides} onChange={onCartaChange} />
                : <p style={{ fontSize:'13px', color:C.red, lineHeight:1.5 }}>Falta crear la tabla de carta en Appwrite y agregar <code>VITE_APPWRITE_CARTA_TABLE_ID</code> (mira <code>.env.example</code>).</p>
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
