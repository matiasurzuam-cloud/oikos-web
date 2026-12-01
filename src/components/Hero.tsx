import { useEffect, useRef } from 'react'
import logoWhite from '@/imports/oikos-logo-hero-white.webp'
import { ADDRESS, GOOGLE_REVIEWS_URL, HAPPY_HOUR, hoursOf, verPrecio } from '@/lib/site'
import type { PlatoDelDia } from '@/components/Promos'

// Pizarra "Hoy en OIKO'S": platos del día y pizza del mes que el local carga desde el panel admin.
// Se escribe línea por línea al cargar, sobre la foto de la portada.
function Pizarra({ platos, pizza, open }: { platos: PlatoDelDia[]; pizza: PlatoDelDia; open: boolean }) {
  const activos = platos.filter(p => p.activo && p.nombre.trim())
  const conPizza = pizza.activo && pizza.nombre.trim()
  let line = 0
  const delay = () => ({ animationDelay: `${0.25 + (line++) * 0.18}s` })

  const Item = ({ p }: { p: PlatoDelDia }) => (
    <li className="chalk-line" style={{ ...delay(), listStyle:'none' }}>
      <div style={{ display:'flex', alignItems:'baseline', gap:'10px' }}>
        <span className="serif" style={{ fontSize:'clamp(19px,2.2vw,23px)', fontStyle:'italic', lineHeight:1.25 }}>{p.nombre}</span>
        {p.precio.trim() && <><span className="pizarra__leader" aria-hidden="true" /><span className="num" style={{ fontSize:'18px', fontWeight:700 }}>{verPrecio(p.precio)}</span></>}
      </div>
      {p.descripcion.trim() && <p style={{ fontSize:'15px', color:'rgba(239,237,228,0.68)', marginTop:'2px' }}>{p.descripcion}</p>}
    </li>
  )

  return (
    <div className="pizarra">
      <div className="pizarra__board">
        <h2 className="serif chalk-line" style={{ ...delay(), fontSize:'clamp(30px,4vw,42px)', fontWeight:500, fontStyle:'italic', lineHeight:1, marginBottom:'22px' }}>Hoy en OIKO'S</h2>

        {activos.length > 0 ? (
          <>
            <p className="chalk-line" style={{ ...delay(), fontSize:'15px', color:'rgba(239,237,228,0.7)', marginBottom:'10px' }}>Platos del día</p>
            <ul style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
              {activos.map((p, i) => <Item key={p.nombre + i} p={p} />)}
            </ul>
          </>
        ) : (
          <ul style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
            <li className="chalk-line serif" style={{ ...delay(), listStyle:'none', fontSize:'clamp(20px,2.4vw,24px)', fontStyle:'italic' }}>
              {open ? `Abierto ${hoursOf()}` : `Hoy atendemos ${hoursOf()}`}
            </li>
            <li className="chalk-line" style={{ ...delay(), listStyle:'none', fontSize:'17px', color:'rgba(239,237,228,0.8)' }}>La carta completa está más abajo</li>
            <li className="chalk-line" style={{ ...delay(), listStyle:'none', fontSize:'17px', color:'rgba(239,237,228,0.8)' }}>{HAPPY_HOUR}</li>
          </ul>
        )}

        {conPizza && (
          <div className="chalk-line" style={{ ...delay(), marginTop:'26px', paddingTop:'18px', borderTop:'2px dashed rgba(239,237,228,0.22)' }}>
            <p style={{ fontSize:'15px', color:'rgba(239,237,228,0.7)', marginBottom:'6px' }}>Pizza del mes</p>
            <ul><Item p={pizza} /></ul>
          </div>
        )}
      </div>
    </div>
  )
}

// Portada a pantalla completa: la terraza de fondo, que se mueve más lento que la página al bajar (parallax)
export default function Hero({ onVerMenu, pizzaDelMes, platosDelDia, open }: {
  onVerMenu: () => void
  pizzaDelMes: PlatoDelDia
  platosDelDia: PlatoDelDia[]
  open: boolean
}) {
  const bg = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const update = () => {
      frame = 0
      const y = Math.min(window.scrollY, window.innerHeight * 1.2)
      if (bg.current) bg.current.style.transform = `translate3d(0, ${y * 0.35}px, 0) scale(${1.08 + y * 0.00008})`
      if (content.current) content.current.style.transform = `translate3d(0, ${y * 0.12}px, 0)`
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame) }
  }, [])

  return (
    <section id="hoy" className="hero">
      <div ref={bg} className="hero__bg" aria-hidden="true">
        <picture>
          <source media="(max-width: 700px)" srcSet="/images/hero-mesas.webp" />
          <img src="/images/hero-terraza.webp" alt="" fetchPriority="high" />
        </picture>
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div ref={content} className="hero__inner">
        <div className="hero__intro">
          <h1 style={{ margin:0 }}>
            <img src={logoWhite} alt="OIKO'S, cocina casera y pastelería en Molina" width={1040} height={474}
              className="hero__logo" />
          </h1>
          <p className="hero__lead">
            Almuerzos del día, sándwiches en pan artesanal, pizzas y la vitrina de pasteles. En {ADDRESS}, Molina.
          </p>
          <p style={{ marginTop:'10px', fontSize:'17px', color:'rgba(255,255,255,0.86)' }}>
            Hoy {hoursOf()}.{' '}
            <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" style={{ color:'#fff', textUnderlineOffset:'3px' }}>Ver reseñas en Google</a>
          </p>
          <div style={{ display:'flex', gap:'12px', flexWrap:'wrap', marginTop:'30px' }}>
            <button onClick={onVerMenu} className="btn btn-primary">Ver la carta</button>
            <a href="#reservas" className="btn btn-light">Reservar mesa</a>
          </div>
        </div>

        <div className="hero__board">
          <Pizarra platos={platosDelDia} pizza={pizzaDelMes} open={open} />
        </div>
      </div>

      <a href="#destacados" className="hero__scroll" aria-label="Bajar a los platos">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </a>
    </section>
  )
}
