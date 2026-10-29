import type { ReactNode } from 'react'
import oikosLogo from '@/imports/oikos-logo.png'
import { C } from '@/theme'
import { SOCIAL, ADDRESS } from '@/lib/site'
import { Divider } from '@/components/ui'

const SOCIAL_ICONS: { key: keyof typeof SOCIAL; label: string; icon: ReactNode }[] = [
  { key:'instagram', label:'Instagram', icon:<><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></> },
  { key:'facebook', label:'Facebook', icon:<path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/> },
]

export default function Footer() {
  const socials = SOCIAL_ICONS.filter(s => SOCIAL[s.key])
  return (
    <footer style={{ background:C.surface, borderTop:`1px solid ${C.border}`, padding:'64px 32px 40px' }}>
      <div style={{ maxWidth:'1200px', margin:'0 auto' }}>
        <div style={{ display:'flex', flexWrap:'wrap', alignItems:'flex-start', justifyContent:'space-between', gap:'48px', marginBottom:'56px' }}>
          <div>
            <img src={oikosLogo} alt="OIKO'S" loading="lazy" style={{ height:'60px', objectFit:'contain', filter:'drop-shadow(0 0 14px rgba(196,125,59,0.3))', marginBottom:'16px', display:'block' }} />
            <p className="serif" style={{ fontSize:'13px', fontStyle:'italic', color:C.muted, maxWidth:'260px', lineHeight:1.6 }}>
              "Honrando las recetas artesanales de nuestra tierra."
            </p>
          </div>
          {socials.length > 0 && (
            <div style={{ display:'flex', gap:'10px' }}>
              {socials.map(({ key, label, icon })=>(
                <a key={key} href={SOCIAL[key]} target="_blank" rel="noopener noreferrer" aria-label={label} style={{ width:'42px', height:'42px', borderRadius:'50%', background:C.faint, border:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'center', color:C.muted, textDecoration:'none', transition:'all 0.2s' }}
                  onMouseEnter={e=>{e.currentTarget.style.color=C.amber;e.currentTarget.style.borderColor='rgba(196,125,59,0.25)'}}
                  onMouseLeave={e=>{e.currentTarget.style.color=C.muted;e.currentTarget.style.borderColor=C.border}}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{icon}</svg>
                </a>
              ))}
            </div>
          )}
        </div>
        <Divider />
        <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:'8px', paddingTop:'24px' }}>
          <p style={{ fontSize:'12px', color:'rgba(237,233,224,0.35)' }}>© {new Date().getFullYear()} OIKO'S — Sabor y Tradición Molinense</p>
          <p style={{ fontSize:'12px', color:'rgba(237,233,224,0.3)' }}>{ADDRESS} · Molina, Maule ✦</p>
        </div>
      </div>
    </footer>
  )
}
