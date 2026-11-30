import { C } from '@/theme'
import logoHero from '@/imports/oikos-logo-hero.webp'
import { ADDRESS, GOOGLE_REVIEWS_URL, HAPPY_HOUR, hoursOf, verPrecio } from '@/lib/site'
import type { PlatoDelDia } from '@/components/Promos'

// Pizarra "Hoy en OIKO'S": platos del día y pizza del mes que el local carga desde el panel admin.
// Es el único elemento llamativo de la página y la única animación (se escribe al cargar).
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

export default function Hero({ onVerMenu, pizzaDelMes, platosDelDia, open }: {
  onVerMenu: () => void
  pizzaDelMes: PlatoDelDia
  platosDelDia: PlatoDelDia[]
  open: boolean
}) {
  return (
    <section id="hoy" style={{ maxWidth:'1180px', margin:'0 auto', padding:'clamp(32px,6vw,72px) clamp(16px,4vw,32px) clamp(36px,5vw,56px)', display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap:'clamp(32px,5vw,64px)', alignItems:'center' }}>
      <div>
        <h1 style={{ margin:0 }}>
          <img src={logoHero} alt="OIKO'S, cocina casera y pastelería en Molina" width={1040} height={474}
            style={{ display:'block', width:'min(100%, 460px)', height:'auto' }} />
        </h1>
        <p style={{ marginTop:'22px', fontSize:'19px', lineHeight:1.55, color:C.muted, maxWidth:'34em' }}>
          Almuerzos del día, sándwiches en pan artesanal, pizzas y la vitrina de pasteles. En {ADDRESS}, Molina.
        </p>
        <p style={{ marginTop:'10px', fontSize:'17px', color:C.text }}>
          Hoy {hoursOf()}.{' '}
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" style={{ color:C.amber, textUnderlineOffset:'3px' }}>Ver reseñas en Google</a>
        </p>
        <div style={{ display:'flex', gap:'12px', flexWrap:'wrap', marginTop:'30px' }}>
          <button onClick={onVerMenu} className="btn btn-primary">Ver la carta</button>
          <a href="#reservas" className="btn btn-ghost">Reservar mesa</a>
        </div>
      </div>

      <Pizarra platos={platosDelDia} pizza={pizzaDelMes} open={open} />
    </section>
  )
}
