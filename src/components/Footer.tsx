import type { ReactNode } from 'react'
import logo from '@/imports/oikos-logo-white.webp'
import { C } from '@/theme'
import { SOCIAL, ADDRESS } from '@/lib/site'

const SOCIAL_ICONS: { key: keyof typeof SOCIAL; label: string; icon: ReactNode }[] = [
  { key:'instagram', label:'Instagram', icon:<><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></> },
  { key:'facebook', label:'Facebook', icon:<path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/> },
]

export default function Footer() {
  const socials = SOCIAL_ICONS.filter(s => SOCIAL[s.key])
  return (
    <footer style={{ background:C.pizarra, color:C.tiza, textAlign:'center', padding:'56px clamp(16px,4vw,32px) 40px' }}>
      <img src={logo} alt="OIKO'S, sabor y tradición molinense" loading="lazy" width={150} height={68} style={{ height:'68px', width:'auto', margin:'0 auto', display:'block' }} />
      <p style={{ marginTop:'18px', fontSize:'17px' }}>{ADDRESS}, Molina</p>
      {socials.length > 0 && (
        <div style={{ display:'flex', gap:'12px', justifyContent:'center', marginTop:'16px' }}>
          {socials.map(({ key, label, icon }) => (
            <a key={key} href={SOCIAL[key]} target="_blank" rel="noopener noreferrer" aria-label={label} style={{ color:C.tiza }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{icon}</svg>
            </a>
          ))}
        </div>
      )}
      <p style={{ marginTop:'24px', fontSize:'14px', color:'rgba(239,237,228,0.6)' }}>© {new Date().getFullYear()} OIKO'S</p>
    </footer>
  )
}
