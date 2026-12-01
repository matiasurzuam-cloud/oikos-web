import { useEffect, useRef, useState, type ElementType } from 'react'

const finePointer = () => window.matchMedia('(pointer: fine)').matches
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ─── Luz de lámpara ───────────────────────────────────────────────────────────
// Un halo cálido sigue al cursor por toda la página, como la luz de las lámparas del comedor.
// Solo con mouse (en celular no hay cursor que seguir).
export function Lamp() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!finePointer()) return
    let frame = 0, x = 0, y = 0
    const paint = () => {
      frame = 0
      ref.current?.style.setProperty('--x', `${x}px`)
      ref.current?.style.setProperty('--y', `${y}px`)
      ref.current?.classList.add('is-on')
    }
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (!frame) frame = requestAnimationFrame(paint) }
    const leave = () => ref.current?.classList.remove('is-on')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame) }
  }, [])
  return <div ref={ref} className="lamp" aria-hidden="true" />
}

// ─── Botones magnéticos ───────────────────────────────────────────────────────
// Los botones con clase "magnetic" se acercan un poco al cursor cuando pasa cerca.
export function useMagnetic() {
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return
    let current: HTMLElement | null = null
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest?.<HTMLElement>('.magnetic') ?? null
      if (current && current !== el) { current.style.translate = ''; current = null }
      if (!el) return
      current = el
      const r = el.getBoundingClientRect()
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height
      el.style.translate = `${dx * 10}px ${dy * 8}px`
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
}

// ─── Plato que vuela al pedido ────────────────────────────────────────────────
// Al agregar un plato, una copia de su foto viaja en curva hasta el botón "Pedido", que rebota.
export function flyToCart(from: HTMLElement | null | undefined) {
  const target = document.getElementById('cart-target')
  const bump = () => target?.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(0.96)' }, { transform: 'scale(1)' }],
    { duration: 450, easing: 'ease-out' },
  )
  const img = from?.querySelector('img')
  if (!img || !target || reducedMotion()) { bump(); return }

  const a = img.getBoundingClientRect(), b = target.getBoundingClientRect()
  const size = Math.min(a.width, a.height, 120)
  const ghost = img.cloneNode() as HTMLImageElement
  Object.assign(ghost.style, {
    position: 'fixed', left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`, height: `${size}px`, objectFit: 'cover', borderRadius: '50%', zIndex: '70', pointerEvents: 'none',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5), 0 0 0 2px #E0A66B',
  })
  document.body.appendChild(ghost)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const anim = ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(0.7)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.18)`, opacity: 0.4 },
  ], { duration: 750, easing: 'cubic-bezier(0.45,0,0.2,1)' })
  // Se retira al llegar (o igual a los 900 ms, si el navegador pausó la animación)
  let done = false
  const finish = () => { if (done) return; done = true; ghost.remove(); bump() }
  anim.onfinish = finish
  setTimeout(finish, 900)
}

// ─── Título escrito con tiza ──────────────────────────────────────────────────
// Las letras aparecen una tras otra cuando el título entra en pantalla (como la pizarra de la portada).
export function ChalkTitle({ as: Tag = 'h2', text, className, id, style }: {
  as?: ElementType; text: string; className?: string; id?: string; style?: React.CSSProperties
}) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) { setShown(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    // Si el título nunca llega a verse completo (p. ej. se saltó con un enlace), se muestra igual
    const t = setTimeout(() => setShown(true), 4000)
    return () => { io.disconnect(); clearTimeout(t) }
  }, [])
  let i = 0
  return (
    <Tag ref={ref} id={id} className={`${className ?? ''} chalk-title${shown ? ' is-in' : ''}`} style={style} aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} aria-hidden="true" style={{ display:'inline-block', whiteSpace:'nowrap' }}>
          {[...word].map((ch, k) => <span key={k} className="chalk-title__ch" style={{ transitionDelay: `${(i++) * 28}ms` }}>{ch}</span>)}
          {w < text.split(' ').length - 1 && <span className="chalk-title__ch">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  )
}
