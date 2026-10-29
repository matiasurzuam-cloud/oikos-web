import { useState, useEffect, useRef, type ReactNode, type CSSProperties } from 'react'
import oikosWatermark from '@/imports/oikos-logo-watermark.png'
import { C } from '@/theme'

// ─── Small reusables ───────────────────────────────────────────────────────────
export const Label = ({ children }: { children: string }) => (
  <p style={{ color: C.amber, fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '12px' }}>
    {children}
  </p>
)

export const Divider = () => <div style={{ height: '1px', background: C.border, width: '100%' }} />

// Estilo compartido de los campos de formulario (reservas, carrito, admin)
export const inputStyle: CSSProperties = {
  width: '100%', padding: '12px 16px', borderRadius: '12px',
  background: C.faint, border: `1px solid ${C.border}`,
  color: C.text, fontSize: '14px', outline: 'none',
  fontFamily: 'inherit', transition: 'border-color 0.2s',
}
export const onFieldFocus = (e: { target: { style: { borderColor: string } } }) => (e.target.style.borderColor = C.amber)
export const onFieldBlur  = (e: { target: { style: { borderColor: string } } }) => (e.target.style.borderColor = C.border)

// Aparece con un fade + slide-up sutil cuando entra al viewport (una sola vez)
export function Reveal({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); obs.disconnect() }
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''}${className ? ' ' + className : ''}`} style={style}>{children}</div>
}

// Separador decorativo entre secciones: línea con degradado + ✦, para no dejar
// el límite entre dos bloques como un corte plano de color sólido
export function SectionOrnament() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'18px', padding:'0 32px' }} aria-hidden="true">
      <span style={{ height:'1px', width:'96px', maxWidth:'20vw', background:'linear-gradient(to right, transparent, rgba(196,125,59,0.5))' }} />
      <span style={{ color:C.amber, fontSize:'13px' }}>✦</span>
      <span style={{ height:'1px', width:'96px', maxWidth:'20vw', background:'linear-gradient(to left, transparent, rgba(196,125,59,0.5))' }} />
    </div>
  )
}

// Capa de fondo compartida (textura de marca + resplandores difusos) para que las
// secciones con harto espacio vacío no se sientan planas. Va como primer hijo de
// una sección con position:relative — el contenido real (que va después en el DOM)
// pinta encima sin necesitar z-index explícito.
export function SectionBackdrop({ blobPosition = 'top-right' }: { blobPosition?: 'top-right' | 'bottom-left' }) {
  const blobStyle: CSSProperties = blobPosition === 'top-right'
    ? { top: '-10%', right: '-8%' }
    : { bottom: '-10%', left: '-8%' }
  return (
    <div style={{ position:'absolute', inset:0, overflow:'hidden', pointerEvents:'none' }} aria-hidden="true">
      <div style={{ position:'absolute', inset:0, backgroundImage:`url(${oikosWatermark})`, backgroundRepeat:'repeat', backgroundSize:'130px 60px', opacity:0.05 }} />
      <div style={{ position:'absolute', width:'46vw', height:'46vw', maxWidth:'620px', maxHeight:'620px', borderRadius:'50%', background:'radial-gradient(circle, rgba(196,125,59,0.14), transparent 70%)', filter:'blur(10px)', ...blobStyle }} />
    </div>
  )
}

export function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
  )
}
