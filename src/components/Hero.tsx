import oikosWatermark from '@/imports/oikos-logo-watermark.png'
import { C } from '@/theme'
import { ADDRESS, GOOGLE_REVIEWS_URL } from '@/lib/site'
import { CATS } from '@/data/carta'
import { PromoCard, PlatosDelDiaCard, type PlatoDelDia } from '@/components/Promos'

const HERO_IMG = '/images/general-mesas.webp'

export default function Hero({ onVerMenu, pizzaDelMes, platosDelDia }: {
  onVerMenu: () => void
  pizzaDelMes: PlatoDelDia
  platosDelDia: PlatoDelDia[]
}) {
  const stats: { value: string; label: string; href?: string }[] = [
    { value:'⭐ 4.9', label:'Ver reseñas en Google', href: GOOGLE_REVIEWS_URL },
    { value:`${CATS.length}`, label:'Categorías' },
    { value:'2020', label:'Desde' },
    { value:ADDRESS, label:'Molina, Chile' },
  ]

  return (
    <section style={{ position:'relative', minHeight:'100vh', display:'flex', alignItems:'flex-end' }}>
      <div style={{ position:'absolute', inset:0, overflow:'hidden' }}>
        <img src={HERO_IMG} alt="" aria-hidden="true" style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', transform:'scale(1.2)', filter:'blur(28px) brightness(0.5)' }} />
        <div style={{ position:'absolute', inset:0, backgroundImage:`url(${oikosWatermark})`, backgroundRepeat:'repeat', backgroundSize:'140px 64px', opacity:0.14, mixBlendMode:'soft-light' }} />
        <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse 60% 55% at center, transparent 40%, rgba(196,125,59,0.16) 100%)' }} />
        <img src={HERO_IMG} alt="Interior OIKO'S" fetchPriority="high" className="object-cover md:object-contain" style={{
          position:'relative', width:'100%', height:'100%',
          filter:'drop-shadow(0 20px 60px rgba(0,0,0,0.5))',
          maskImage:'radial-gradient(ellipse 78% 82% at center, black 55%, transparent 100%)',
          WebkitMaskImage:'radial-gradient(ellipse 78% 82% at center, black 55%, transparent 100%)',
        }} />
        <div className="grain" style={{ position:'absolute', inset:0, opacity:0.5, mixBlendMode:'overlay', pointerEvents:'none' }} />
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, #07060A 0%, rgba(7,6,10,0.65) 55%, rgba(7,6,10,0.2) 100%)' }} />
      </div>

      <div style={{ position:'relative', zIndex:1, width:'100%', maxWidth:'1200px', margin:'0 auto', padding:'96px 32px 80px' }}>
        <h1 className="serif" style={{ fontSize:'clamp(3rem,8vw,7.5rem)', fontWeight:900, lineHeight:0.92, letterSpacing:'-0.03em', marginBottom:'32px' }}>
          El Sabor<br />de la{' '}
          <em style={{ color:C.amber, fontStyle:'italic' }}>Tradición</em>
          <br />en Molina
        </h1>

        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:'24px' }}>
          <p style={{ fontSize:'15px', lineHeight:1.7, color:'rgba(237,233,224,0.7)', maxWidth:'420px' }}>
            Masas y panes 100% artesanales · Cafetería de autor · Almuerzos caseros · Pizzas al horno y happy hour.
          </p>
          <div style={{ display:'flex', gap:'12px', flexWrap:'wrap' }}>
            <button onClick={onVerMenu}
              style={{ display:'flex', alignItems:'center', gap:'10px', padding:'14px 28px', borderRadius:'999px', background:C.amber, color:'white', border:'none', cursor:'pointer', fontSize:'14px', fontWeight:700, fontFamily:'inherit', boxShadow:'0 0 32px rgba(196,125,59,0.25)', transition:'all 0.2s' }}
              onMouseEnter={e=>(e.currentTarget.style.transform='translateY(-1px)')}
              onMouseLeave={e=>(e.currentTarget.style.transform='translateY(0)')}>
              Ver Menú
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
            <a href="#galeria" style={{ display:'flex', alignItems:'center', padding:'14px 28px', borderRadius:'999px', color:C.muted, border:`1px solid ${C.border}`, fontSize:'14px', fontWeight:600, textDecoration:'none', transition:'border-color 0.2s' }}
              onMouseEnter={e=>(e.currentTarget.style.borderColor='rgba(196,125,59,0.35)')}
              onMouseLeave={e=>(e.currentTarget.style.borderColor=C.border)}>
              Conocer el Local
            </a>
          </div>
        </div>

        <div className="lg:absolute lg:top-[84px] lg:right-8 lg:w-[380px]" style={{ marginTop:'32px', position:'relative', display:'flex', flexDirection:'column', gap:'16px' }}>
          <PromoCard promo={pizzaDelMes} emoji="🍕" title="Pizza del Mes" subtitle="Promoción especial de este mes" ribbon="MES" />
          <PlatosDelDiaCard platos={platosDelDia} />
        </div>

        {/* Bottom stats */}
        <div style={{ marginTop:'64px', paddingTop:'32px', borderTop:`1px solid ${C.border}`, display:'flex', gap:'48px', flexWrap:'wrap' }}>
          {stats.map(({ value, label, href }) => {
            const body = (
              <>
                <p style={{ fontSize:'18px', fontWeight:700, color:C.text }}>{value}</p>
                <p style={{ fontSize:'12px', color: href ? C.amber : C.muted, marginTop:'2px', textDecoration: href ? 'underline' : 'none', textUnderlineOffset:'3px' }}>{label}</p>
              </>
            )
            return href
              ? <a key={label} href={href} target="_blank" rel="noopener noreferrer" style={{ textDecoration:'none' }}>{body}</a>
              : <div key={label}>{body}</div>
          })}
        </div>
      </div>
    </section>
  )
}
