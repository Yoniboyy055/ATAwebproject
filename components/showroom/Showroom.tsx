'use client'

import { useEffect, useMemo, useState } from 'react'
import { BRAND } from '@/lib/config'

type Deal = { id: string; title: string; description: string | null; price: number | null; currency: string; endsAt: string | null; image: string | null; tour: string | null }
type Tour = { id: string; title: string; type: string; description: string | null; price: number | null; includes: string[]; recommended: boolean }
type Data = {
  updatedAt: string
  contact: { name: string; mobile: string; office: string; whatsapp: string; email: string; address: string }
  deals: Deal[]
  tours: Tour[]
}

type InstallPrompt = Event & { prompt: () => void; userChoice: Promise<unknown> }

// Built in, so the contact details show even on a first visit with no signal.
const FALLBACK_CONTACT = {
  name: BRAND.name, mobile: BRAND.phoneMobile, office: BRAND.phoneOffice,
  whatsapp: BRAND.whatsappNumber, email: BRAND.email, address: `${BRAND.addressLine1}, ${BRAND.city}`,
}

const STORE = 'ata_showroom_v1'
const REF = 'ata_ref'

const ROOMS = [
  { key: 'asmara', name: 'Asmara', line: 'The highland capital, on the plateau.', img: '/images/dest-asmara-1200.webp' },
  { key: 'keren', name: 'Keren', line: 'A green highland town and its market.', img: '/images/dest-keren-1200.webp' },
  { key: 'massawa', name: 'Massawa', line: 'The old port on the Red Sea.', img: '/images/dest-massawa-1200.webp' },
  { key: 'dahlak', name: 'Dahlak', line: 'Islands off the coast.', img: '/images/dest-dahlak-1200.webp' },
]

// 002917197086 or 07 197 086 style numbers become +2917197086.
function intl(num: string) {
  const d = (num || '').replace(/[^\d+]/g, '')
  if (d.startsWith('+')) return d
  if (d.startsWith('00')) return '+' + d.slice(2)
  if (d.startsWith('291')) return '+' + d
  return d
}

function pretty(n: string) {
  const m = n.match(/^\+291(\d)(\d{3})(\d{3})$/)
  return m ? `+291 ${m[1]} ${m[2]} ${m[3]}` : n
}

function money(p: number | null, cur: string) {
  if (p == null) return 'Ask us'
  return `${cur === 'USD' ? '$' : cur + ' '}${p.toLocaleString('en-US')}`
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export default function Showroom() {
  const [data, setData] = useState<Data | null>(null)
  const [saved, setSaved] = useState(false) // true when showing the copy kept on the phone
  const [ref, setRef] = useState('')
  const [installEvt, setInstallEvt] = useState<InstallPrompt | null>(null)
  const [installed, setInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const r = (params.get('ref') || '').replace(/[^A-Za-z0-9-]/g, '').slice(0, 12)
    if (r) localStorage.setItem(REF, r)
    setRef(r || localStorage.getItem(REF) || '')

    const cached = localStorage.getItem(STORE)
    if (cached) { try { setData(JSON.parse(cached)); setSaved(true) } catch {} }
    fetch('/api/showroom', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json().then((d: Data) => ({ d, fromSaved: res.headers.get('X-Showroom-Saved') === '1' })) : Promise.reject()))
      .then(({ d, fromSaved }) => { setData(d); setSaved(fromSaved); if (!fromSaved) localStorage.setItem(STORE, JSON.stringify(d)) })
      .catch(() => { setSaved(true); setFailed(true) })

    setIsIOS(/iphone|ipad|ipod/i.test(navigator.userAgent))
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)
    const onPrompt = (e: Event) => { e.preventDefault(); setInstallEvt(e as InstallPrompt) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', () => { setInstalled(true); setInstallEvt(null) })

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/showroom-sw.js', { scope: '/showroom' }).then((reg) => {
        const send = (w: ServiceWorker | null) => w && w.postMessage({ cache: performance.getEntriesByType('resource').map((e) => e.name).concat(window.location.pathname) })
        if (reg.active) send(reg.active)
        navigator.serviceWorker.ready.then((r) => send(r.active))
      }).catch(() => {})
    }
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const c = data?.contact ?? FALLBACK_CONTACT
  const mobile = intl(c.mobile || '')
  const office = intl(c.office || '')
  const wa = (c.whatsapp || '').replace(/\D/g, '')

  const sms = useMemo(() => (topic?: string) => {
    const lines = [`Hello Amanuel Travel, I saw your showroom.`, topic ? `I am interested in: ${topic}.` : 'I would like to plan a trip.', ref ? `Code: ${ref}` : '']
    return `sms:${mobile}?&body=${encodeURIComponent(lines.filter(Boolean).join(' '))}`
  }, [mobile, ref])
  const whatsapp = (topic?: string) =>
    `https://wa.me/${wa}?text=${encodeURIComponent(`Hello Amanuel Travel, I saw your showroom. ${topic ? `I am interested in: ${topic}.` : ''} ${ref ? `Code: ${ref}` : ''}`.trim())}`

  const install = async () => {
    if (installEvt) { installEvt.prompt(); await installEvt.userChoice.catch(() => null); setInstallEvt(null) }
    else setShowHelp(true)
  }

  return (
    <div className="sr">
      <header className="sr-entry">
        <div className="sr-entry-img" style={{ backgroundImage: 'url(/images/dest-asmara-1200.webp)' }} />
        <div className="sr-entry-shade" />
        <div className="sr-entry-copy">
          <p className="sr-eyebrow">Amanuel Travel Agency · Asmara</p>
          <h1>The <em>Showroom</em></h1>
          <p className="sr-lead">Walk through Eritrea room by room, see this week&rsquo;s deals, and send us one message to start.</p>
          <div className="sr-actions">
            <a className="sr-btn sr-btn-light" href={sms()}>Text us</a>
            <a className="sr-btn sr-btn-ghost" href={`tel:${mobile}`}>Call</a>
          </div>
          <p className="sr-stamp">
            {data ? (saved ? `Saved copy · deals as of ${shortDate(data.updatedAt)}` : `Live · deals updated ${shortDate(data.updatedAt)}`) : failed ? 'No signal right now. You can still text or call us.' : 'Opening the showroom…'}
          </p>
          {!installed && (
            <button className="sr-install" onClick={install}>Keep the showroom on this phone</button>
          )}
        </div>
        <span className="sr-scroll" aria-hidden="true">Scroll to enter ↓</span>
      </header>

      <section className="sr-deals" aria-labelledby="deals-h">
        <div className="sr-sec-head">
          <p className="sr-kick">Live deals</p>
          <h2 id="deals-h">On the board <em>this week</em></h2>
        </div>
        {data && data.deals.length === 0 && <p className="sr-empty">New deals are coming soon. Text us and we will tell you what&rsquo;s on.</p>}
        <div className="sr-rail">
          {data?.deals.map((d) => (
            <article className="sr-ticket" key={d.id}>
              <div className="sr-ticket-img" style={d.image ? { backgroundImage: `url(${d.image})` } : undefined} />
              <div className="sr-ticket-body">
                {d.tour && <p className="sr-ticket-tour">{d.tour}</p>}
                <h3>{d.title}</h3>
                {d.description && <p className="sr-ticket-desc">{d.description}</p>}
              </div>
              <div className="sr-ticket-stub">
                <span className="sr-price">{money(d.price, d.currency)}</span>
                {d.endsAt && <span className="sr-until">until {shortDate(d.endsAt)}</span>}
                <a className="sr-btn sr-btn-dark" href={sms(d.title)}>Text about this deal</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {ROOMS.map((r, i) => (
        <section className="sr-room" key={r.key} aria-labelledby={`room-${r.key}`}>
          <div className="sr-room-img" style={{ backgroundImage: `url(${r.img})` }} />
          <div className="sr-room-shade" />
          <div className="sr-room-copy">
            <span className="sr-room-no">Room {String(i + 1).padStart(2, '0')}</span>
            <h2 id={`room-${r.key}`}>{r.name}</h2>
            <p>{r.line}</p>
            <a className="sr-btn sr-btn-light" href={sms(`a trip to ${r.name}`)}>Ask about {r.name}</a>
          </div>
        </section>
      ))}

      <section className="sr-tours" aria-labelledby="tours-h">
        <div className="sr-sec-head">
          <p className="sr-kick">Our tours</p>
          <h2 id="tours-h">Planned <em>with you</em></h2>
        </div>
        <ul className="sr-tour-list">
          {data?.tours.map((t) => (
            <li key={t.id}>
              <div>
                <h3>{t.title}{t.recommended && <span className="sr-pick">Most asked</span>}</h3>
                {t.description && <p>{t.description}</p>}
                {t.includes?.length > 0 && <p className="sr-incl">{t.includes.slice(0, 4).join(' · ')}</p>}
              </div>
              <div className="sr-tour-side">
                <span className="sr-price">{t.price == null ? 'Ask us' : `$${t.price.toLocaleString('en-US')}`}</span>
                <a className="sr-link" href={sms(t.title)}>Text us →</a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="sr-contact" id="contact" aria-labelledby="contact-h">
        <p className="sr-kick">The front desk</p>
        <h2 id="contact-h">One message <em>starts it</em></h2>
        <p className="sr-big-num"><a href={`tel:${mobile}`}>{pretty(mobile)}</a></p>
        <div className="sr-actions">
          <a className="sr-btn sr-btn-dark" href={sms()}>Send a text</a>
          <a className="sr-btn sr-btn-outline" href={`tel:${mobile}`}>Call</a>
          {wa && <a className="sr-btn sr-btn-outline" href={whatsapp()}>WhatsApp</a>}
        </div>
        <p className="sr-note">No credit? Give us a missed call and we will call you back.</p>
        <p className="sr-addr">{c.address}{office && office !== mobile ? <><br />Office: <a href={`tel:${office}`}>{pretty(office)}</a></> : null}{c.email ? <><br />{c.email}</> : null}</p>
        {ref && <p className="sr-code">Your code: {ref}</p>}
      </section>

      {(showHelp || (isIOS && !installed)) && (
        <section className="sr-help" aria-label="How to keep the showroom on your phone">
          <h3>Keep the showroom on your phone</h3>
          {isIOS ? (
            <p>On iPhone: tap the Share button at the bottom of Safari, then &ldquo;Add to Home Screen&rdquo;. After that it opens without internet.</p>
          ) : (
            <p>In Chrome: tap the menu (three dots), then &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;. After that it opens without internet.</p>
          )}
        </section>
      )}

      <nav className="sr-dock" aria-label="Contact Amanuel Travel">
        <a href={sms()}>Text</a>
        <a href={`tel:${mobile}`}>Call</a>
        {wa ? <a href={whatsapp()}>WhatsApp</a> : <a href="#contact">Visit</a>}
      </nav>
    </div>
  )
}
