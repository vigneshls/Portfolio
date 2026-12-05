// Duotone, multi-colour icons. Each icon uses three colours from its tone:
// --c1 (outline), --t (soft fill) and --c2 (accent detail).
const P = {
  cap: (<><path d="M12 4 2 9l10 5 10-5-10-5z" className="f" /><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" /><path d="M22 9v6" className="a" /></>),
  briefcase: (<><rect x="3" y="7" width="18" height="13" rx="2" className="f" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /><path d="M3 13h18" className="a" /></>),
  flask: (<><path d="M7.5 15h9l2 3.6a1 1 0 0 1-.9 1.4H6.4a1 1 0 0 1-.9-1.4z" className="fa" /><path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4A1.5 1.5 0 0 0 19.5 19L14 9V3" /></>),
  code: (<><path d="M8 8l-4 4 4 4" /><path d="M16 8l4 4-4 4" /><path d="M13.5 6l-3 12" className="a" /></>),
  trophy: (<><path d="M8 4h8v5a4 4 0 0 1-8 0z" className="f" /><path d="M8 6H4v1a3 3 0 0 0 4 2.8M16 6h4v1a3 3 0 0 1-4 2.8" /><path d="M12 13v4M8 20h8M10 17h4" className="a" /></>),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2" className="f" /><path d="M3.5 7l8.5 6 8.5-6" className="a" /></>),
  phone: (<><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" className="f" /></>),
  github: (<><path d="M9 19c-4 1.2-4-2-6-2.5M15 21v-3.1a2.7 2.7 0 0 0-.8-2.1c2.8-.3 5.8-1.4 5.8-6.2a4.8 4.8 0 0 0-1.3-3.3 4.4 4.4 0 0 0-.1-3.3s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.4 2.7 5.3 3 5.3 3a4.4 4.4 0 0 0-.1 3.3A4.8 4.8 0 0 0 3.9 9.6c0 4.8 3 5.9 5.8 6.2A2.7 2.7 0 0 0 9 17.9V21" className="f" /></>),
  globe: (<><circle cx="12" cy="12" r="9" className="f" /><path d="M3 12h18" className="a" /><path d="M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" className="a" /></>),
  shield: (<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" className="f" /><path d="M9 12l2 2 4-4" className="a" /></>),
  cpu: (<><rect x="6" y="6" width="12" height="12" rx="2" className="f" /><rect x="9.5" y="9.5" width="5" height="5" className="fa" /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" /></>),
  cloud: (<><path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 17.5 18z" className="f" /><path d="M12 12v5M9.5 14.5L12 12l2.5 2.5" className="a" /></>),
  database: (<><ellipse cx="12" cy="6" rx="7" ry="3" className="f" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6" /><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" className="a" /></>),
  laptop: (<><rect x="4" y="5" width="16" height="11" rx="1.5" className="f" /><path d="M2 19h20" className="a" /></>),
  book: (<><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" className="f" /><path d="M4 19a2 2 0 0 1 2-2h13" /><path d="M9 7h6" className="a" /></>),
  users: (<><circle cx="9" cy="8" r="3" className="f" /><path d="M3 19a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.5" className="fa" /><path d="M16 14a5 5 0 0 1 5 5" className="a" /></>),
  award: (<><circle cx="12" cy="9" r="6" className="f" /><path d="M8.5 14L7 21l5-3 5 3-1.5-7" className="a" /></>),
  bus: (<><rect x="4" y="3" width="16" height="15" rx="3" className="f" /><path d="M4 11h16" /><circle cx="8" cy="15" r="1.2" className="fa" /><circle cx="16" cy="15" r="1.2" className="fa" /><path d="M6 18v2M18 18v2" className="a" /></>),
  building: (<><rect x="5" y="3" width="14" height="18" className="f" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2" className="a" /><path d="M10 21v-4h4v4" /></>),
  chart: (<><rect x="4" y="11" width="3.5" height="9" className="f" /><rect x="10.25" y="4" width="3.5" height="16" className="fa" /><rect x="16.5" y="14" width="3.5" height="6" className="f" /></>),
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" className="f" /><path d="M3 10h18M8 3v4M16 3v4" /><circle cx="12" cy="15" r="1.6" className="fa" /></>),
  pin: (<><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" className="f" /><circle cx="12" cy="10" r="2.5" className="fa" /></>),
  atom: (<><ellipse cx="12" cy="12" rx="10" ry="4" className="n" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" className="n" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" className="n a" /><circle cx="12" cy="12" r="2" className="fa" /></>),
  lock: (<><rect x="5" y="11" width="14" height="10" rx="2" className="f" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /><circle cx="12" cy="16" r="1.6" className="fa" /></>),
  medical: (<><path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" className="f" /><circle cx="12" cy="12" r="1.6" className="fa" /></>),
  leaf: (<><path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15z" className="f" /><path d="M5 19c3-5 6-8 10-10" className="a" /></>),
  play: (<><rect x="3" y="6" width="18" height="12" rx="4" className="f" /><path d="M10 9l5 3-5 3z" className="fa" /></>),
  file: (<><path d="M6 3h8l4 4v14H6z" className="f" /><path d="M14 3v4h4" /><path d="M9 12h6M9 16h6" className="a" /></>),
  star: (<><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" className="fa" /></>),
  link: (<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" className="a" /></>),
}

export const TONES = ['blue', 'violet', 'teal', 'orange', 'pink', 'amber']

export default function Icon({ name, tone = 'blue', size = 44, plain = false }) {
  const g = P[name] || P.star
  return (
    <span className={`ico tone-${tone}${plain ? ' plain' : ''}`} style={{ '--s': `${size}px` }} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {g}
      </svg>
    </span>
  )
}
