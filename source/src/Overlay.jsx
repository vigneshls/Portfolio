import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import Icon, { TONES } from './Icons.jsx'
import { PROFILE, STATS, EXPERIENCE, EDUCATION, RESEARCH, LEADERSHIP, IMPACT, CONTACT } from './data.js'

const tone = (i) => TONES[i % TONES.length]

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
      { threshold: 0.1 }
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/* Counter writes straight to textContent (no setState). */
function Stat({ value, suffix, label, approx, icon, t }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const obj = { v: 0 }
    el.textContent = '0'
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      gsap.to(obj, { v: value, duration: 1.6, ease: 'power2.out', onUpdate: () => (el.textContent = (approx ? '~' : '') + Math.round(obj.v).toLocaleString('en-IN') + suffix) })
    })
    io.observe(el)
    return () => { io.disconnect(); gsap.killTweensOf(obj) }
  }, [value, suffix, approx])
  return (
    <div className="stat" data-reveal>
      <Icon name={icon} tone={t} size={40} />
      <div><strong ref={ref}>{value}{suffix}</strong><span>{label}</span></div>
    </div>
  )
}

const SecHead = ({ icon, t, eyebrow, title }) => (
  <header className="sechead">
    <Icon name={icon} tone={t} size={52} />
    <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>
  </header>
)

const Sub = ({ children }) => <h3 className="sub"><i />{children}</h3>
const Doi = ({ doi }) => doi ? <a className="doi" href={`https://doi.org/${doi}`} target="_blank" rel="noreferrer">DOI {doi}</a> : null

const FOCUS = [
  ['lock', 'violet', 'Post-quantum cryptography'],
  ['atom', 'blue', 'Quantum computing'],
  ['medical', 'pink', 'Medical AI'],
  ['cloud', 'teal', 'Cloud and distributed systems'],
]
const STAT_ICONS = [['cap', 'blue'], ['code', 'violet'], ['bus', 'teal'], ['trophy', 'orange']]
const EXP_ICONS = [['briefcase', 'blue'], ['code', 'violet'], ['cap', 'teal'], ['cap', 'orange']]
const PLATFORM_ICONS = ['globe', 'star', 'chart', 'building', 'book', 'bus', 'cap', 'briefcase', 'pin', 'file', 'link']
const SYSTEM_ICONS = [['bus', 'teal'], ['building', 'blue'], ['cap', 'violet'], ['link', 'orange']]
const MENTOR_ICONS = [['trophy', 'amber'], ['trophy', 'orange'], ['users', 'teal'], ['award', 'pink']]
const COURSE_ICONS = [['shield', 'violet'], ['cpu', 'blue'], ['cloud', 'teal'], ['database', 'orange'], ['code', 'pink'], ['book', 'amber']]
const CONTACT_ICONS = [['mail', 'blue'], ['phone', 'teal'], ['github', 'violet'], ['file', 'orange'], ['globe', 'pink']]
const SKILL_ICONS = [['code', 'blue'], ['database', 'orange'], ['laptop', 'teal'], ['cpu', 'violet'], ['atom', 'pink'], ['globe', 'blue']]

export default function Overlay() {
  useReveal()
  const contacts = [
    ['Email', PROFILE.email, `mailto:${PROFILE.email}`],
    ['Phone', PROFILE.phone, `tel:+91${PROFILE.phone.replace(/\s/g, '')}`],
    ['GitHub', PROFILE.github, `https://github.com/${PROFILE.github}`],
    ['ORCID', PROFILE.orcid, `https://orcid.org/${PROFILE.orcid}`],
    ['Study resources', PROFILE.site, `https://${PROFILE.site}`],
  ]
  return (
    <main>
      <section id="home" className="sec hero">
        <div className="hero-copy" data-reveal>
          <p className="badge"><Icon name="book" tone="violet" size={22} plain /> Academic and Research Portfolio</p>
          <h1>{PROFILE.name}</h1>
          <p className="lead">{PROFILE.title}</p>
          <p className="lead2">{PROFILE.sub}</p>
          <p className="body">{PROFILE.summary}</p>
          <div className="focus">
            {FOCUS.map(([i, t, l]) => <span key={l} className={`tag tone-${t}`}><Icon name={i} tone={t} size={26} plain />{l}</span>)}
          </div>
          <p className="ids">
            <span><Icon name="pin" tone="orange" size={20} plain /> {PROFILE.location}</span>
            <a href={`https://orcid.org/${PROFILE.orcid}`} target="_blank" rel="noreferrer"><Icon name="link" tone="teal" size={20} plain /> ORCID {PROFILE.orcid}</a>
          </p>
          <div className="cta">
            <a className="btn primary" href="#research">Explore research</a>
            <a className="btn" href="#contact">Get in touch</a>
          </div>
        </div>
        <div className="stats">
          {STATS.map((s, i) => <Stat key={s.label} {...s} icon={STAT_ICONS[i][0]} t={STAT_ICONS[i][1]} />)}
        </div>
      </section>

      <section id="journey" className="sec">
        <div className="panel" data-reveal>
          <SecHead icon="briefcase" t="blue" eyebrow="01 / Journey" title="From lecturer to Head of the Faculty of Computing" />
          <ol className="timeline">
            {EXPERIENCE.map((x, i) => (
              <li key={x.role + x.when}>
                <Icon name={EXP_ICONS[i][0]} tone={EXP_ICONS[i][1]} size={38} />
                <div>
                  <time>{x.when}</time>
                  <h3>{x.role}</h3>
                  <p className="org">{x.org}</p>
                  {x.points.length > 0 && <ul>{x.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                </div>
              </li>
            ))}
          </ol>
          <Sub>Education</Sub>
          <div className="edu">
            {EDUCATION.map((e, i) => (
              <div key={e.degree} className="row">
                <Icon name="cap" tone={tone(i * 2)} size={38} />
                <div><strong>{e.degree}</strong><span>{e.inst}</span><em>{e.year} &middot; {e.result}</em></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="research" className="sec">
        <div className="panel" data-reveal>
          <SecHead icon="flask" t="violet" eyebrow="02 / Research" title="Securing health data against the quantum era" />
          <p className="body">{RESEARCH.intro}</p>
          <div className="glance">
            {[[RESEARCH.journals.length, 'Journal articles', 'file', 'blue'], [RESEARCH.conferences.length, 'Conference papers', 'users', 'violet'], [RESEARCH.patents.length, 'Patent applications', 'shield', 'orange'], [1, 'Best Paper Award', 'award', 'amber']].map(([n, l, i, t]) => (
              <div key={l}><Icon name={i} tone={t} size={34} /><strong>{n}</strong><span>{l}</span></div>
            ))}
          </div>
          <Sub>Journals</Sub>
          <ul className="pubs">
            {RESEARCH.journals.map((j, i) => (
              <li key={j.t} className={`tone-${tone(i)}`}><mark>Journal</mark><b>{j.t}</b><span>{j.v}</span><Doi doi={j.doi} /></li>
            ))}
          </ul>
          <Sub>Conferences</Sub>
          <ul className="pubs">
            {RESEARCH.conferences.map((j, i) => (
              <li key={j.t} className={`tone-${tone(i + 2)}`}>
                <mark>Conference</mark>
                <b>{j.t}</b><span>{j.v}</span>
                {j.badge && <strong className="award"><Icon name="award" tone="amber" size={18} plain /> {j.badge}</strong>}
                <Doi doi={j.doi} />
              </li>
            ))}
          </ul>
          <Sub>Patent applications filed (Indian Patent Office)</Sub>
          <ul className="pubs">
            {RESEARCH.patents.map((p, i) => (
              <li key={p.n} className={`tone-${tone(i + 4)}`}><mark>Patent</mark><b>{p.t}</b><span>Application No. {p.n}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="teaching" className="sec">
        <div className="panel" data-reveal>
          <SecHead icon="book" t="teal" eyebrow="03 / Teaching" title="Teaching, training and outreach" />
          <p className="body">Teaching computer science, security and data science since 2009 across cryptography and network security, machine learning, cloud and distributed systems, databases and programming.</p>
          <Sub>Courses taught (2009 to present)</Sub>
          <div className="rows">
            {IMPACT.courses.map(([k, v], i) => (
              <div key={k} className="row">
                <Icon name={COURSE_ICONS[i][0]} tone={COURSE_ICONS[i][1]} size={38} />
                <div><strong>{k}</strong><span>{v}</span></div>
              </div>
            ))}
          </div>
          <Sub>Selected training and certifications</Sub>
          <ul className="iconlist">
            {CONTACT.training.map((r, i) => <li key={r}><Icon name="calendar" tone={tone(i)} size={30} plain />{r}</li>)}
          </ul>
          <Sub>Outreach and invited talks</Sub>
          <ul className="iconlist">
            {IMPACT.outreach.map((r, i) => <li key={r}><Icon name={i === 3 ? 'play' : 'users'} tone={tone(i + 1)} size={30} plain />{r}</li>)}
          </ul>
        </div>
      </section>

      <section id="leadership" className="sec">
        <div className="panel" data-reveal>
          <SecHead icon="users" t="orange" eyebrow="04 / Leadership" title="Leading and mentoring software teams" />
          <p className="body">{LEADERSHIP.intro}</p>
          <Sub>11 institutional platforms</Sub>
          <div className="chips">
            {LEADERSHIP.platforms.map((p, i) => (
              <span key={p} className={`tone-${tone(i)}`}><Icon name={PLATFORM_ICONS[i]} tone={tone(i)} size={24} plain />{p}</span>
            ))}
          </div>
          <Sub>Selected systems</Sub>
          <div className="cards">
            {LEADERSHIP.systems.map((s, i) => (
              <article key={s.t}>
                <Icon name={SYSTEM_ICONS[i][0]} tone={SYSTEM_ICONS[i][1]} size={42} />
                <h4>{s.t}</h4><p>{s.d}</p>
              </article>
            ))}
          </div>
          <Sub>Student mentoring</Sub>
          <div className="cards">
            {IMPACT.mentoring.map((m, i) => (
              <article key={m.t}>
                <Icon name={MENTOR_ICONS[i][0]} tone={MENTOR_ICONS[i][1]} size={42} />
                <h4>{m.t}</h4><p>{m.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="recognition" className="sec">
        <div className="panel" data-reveal>
          <SecHead icon="trophy" t="amber" eyebrow="05 / Recognition" title="Recognition and academic service" />
          <Sub>Awards and recognition</Sub>
          <ul className="iconlist">
            <li><Icon name="award" tone="amber" size={30} plain />Best Paper Award, ICEICCCE 2022 (Sign Language Recognition using CNN and LDA)</li>
            {IMPACT.recognition.map((r, i) => <li key={r}><Icon name="award" tone={tone(i + 3)} size={30} plain />{r}</li>)}
          </ul>
          <Sub>Peer review and service</Sub>
          <p className="body">{CONTACT.service}</p>
          <Sub>Memberships</Sub>
          <div className="rows">
            <div className="row"><Icon name="users" tone="amber" size={38} /><div><strong>Professional bodies</strong><span>{CONTACT.skills[5][1]}</span></div></div>
          </div>
        </div>
      </section>

      <section id="contact" className="sec last">
        <div className="panel" data-reveal>
          <SecHead icon="mail" t="pink" eyebrow="06 / Contact" title="Let's collaborate" />
          <div className="contact-grid">
            {contacts.map(([k, v, href], i) => (
              <a key={k} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                <Icon name={CONTACT_ICONS[i][0]} tone={CONTACT_ICONS[i][1]} size={40} />
                <span><small>{k}</small>{v}</span>
              </a>
            ))}
          </div>
          <Sub>Technical skills and languages</Sub>
          <div className="rows">
            {CONTACT.skills.filter((_, i) => i !== 5).map(([k, v], i) => (
              <div key={k} className="row">
                <Icon name={SKILL_ICONS[i][0]} tone={SKILL_ICONS[i][1]} size={38} />
                <div><strong>{k}</strong><span>{v}</span></div>
              </div>
            ))}
          </div>
          <p className="foot">&copy; {new Date().getFullYear()} Vignesh L.S. &middot; Theni, Tamil Nadu, India</p>
        </div>
      </section>
    </main>
  )
}
