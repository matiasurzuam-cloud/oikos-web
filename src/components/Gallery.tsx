import { useEffect, useRef } from 'react'
import { ChalkTitle } from '@/components/Effects'

const PHOTOS = [
  { url:'/images/general-mesas.webp',   label:'El comedor, bajo las vigas de madera' },
  { url:'/images/hero-terraza.webp',    label:'La terraza, con fotos de paisajes del Maule', wide:true },
  { url:'/images/pasteleria.webp',      label:'La vitrina de pastelería' },
  { url:'/images/entrada-terraza.webp', label:'La entrada de piedra hacia la terraza' },
]

// "El local": al llegar, la sección queda fija y las fotos avanzan de lado mientras se baja con el scroll.
// En pantallas chicas o con movimiento reducido es una franja normal que se desliza con el dedo.
export default function Gallery() {
  const wrap = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const w = wrap.current, t = track.current
    if (!w || !t) return
    const pinned = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')
    let distance = 0, frame = 0

    const measure = () => {
      if (!pinned.matches) {
        w.style.height = ''; t.style.transform = ''; w.classList.remove('is-pinned'); return
      }
      w.classList.add('is-pinned')
      distance = Math.max(0, t.scrollWidth - window.innerWidth)
      w.style.height = `${window.innerHeight + distance}px`
      update()
    }
    const update = () => {
      frame = 0
      if (!pinned.matches) return
      const top = w.getBoundingClientRect().top
      const progress = Math.min(1, Math.max(0, -top / (distance || 1)))
      t.style.transform = `translate3d(${-progress * distance}px, 0, 0)`
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }

    measure()
    const imgs = [...t.querySelectorAll('img')]
    imgs.forEach(i => i.addEventListener('load', measure))
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    pinned.addEventListener('change', measure)
    return () => {
      imgs.forEach(i => i.removeEventListener('load', measure))
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      pinned.removeEventListener('change', measure)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section id="galeria" ref={wrap} className="gallery" aria-labelledby="h-galeria">
      <div className="gallery__sticky">
        <div className="gallery__head">
          <ChalkTitle id="h-galeria" className="serif" text="El local" />
          <p>Muros de piedra, vigas de pino y una terraza con fotos de paisajes del Maule.</p>
        </div>
        <div ref={track} className="gallery__track">
          {PHOTOS.map(p => (
            <figure key={p.url} className={p.wide ? 'gallery__item gallery__item--wide' : 'gallery__item'}>
              <img src={p.url} alt={p.label} loading="lazy" decoding="async" draggable={false} />
              <figcaption>{p.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
