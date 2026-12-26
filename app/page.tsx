import Link from 'next/link'
import type { Metadata } from 'next'
import { BRAND } from '@/lib/config'
import V2EnquiryForm from '@/components/v2/V2EnquiryForm'
import '../styles/v2-home.css'

export const metadata: Metadata = {
  title: 'Amanuel Travel Agency — From the plateau to the coast',
  description:
    'Eritrea journeys planned with you by Amanuel Travel Agency in Asmara, from the highlands to the Red Sea.',
  robots: { index: false, follow: false },
}

export default function HomePage() {
  return (
    <main className="v2">
      <div className="v2-hero">
        <header className="v2-top">
          <Link href="/" className="v2-mark">Amanuel Travel<small>Eritrea</small></Link>
          <nav className="v2-nav" aria-label="Main">
            <Link href="/packages">Journeys</Link>
            <Link href="/destinations">Asmara &amp; Massawa</Link>
            <Link href="/about">Why ATA</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </header>
        <div className="v2-copy">
          <p className="v2-eyebrow">From the highlands to the Red Sea</p>
          <h1>From the plateau<br />to the <em>coast</em></h1>
          <p className="v2-sub">A road that drops from Asmara toward Massawa. We plan the journey with you.</p>
          <a href="#enquire" className="v2-btn">Request a consultation →</a>
          <a href="#journey" className="v2-link">Explore the journey ↓</a>
        </div>
        <span className="v2-tag">Concept image · not a photograph</span>
      </div>

      <section>
        <div className="v2-wrap">
          <p className="v2-kick">Why travel with us</p>
          <h2>Arranged by people, <em>not by a form.</em></h2>
          <p className="v2-lead">Every enquiry is answered by a person. Nothing is booked until you have spoken with us and confirmed the details together.</p>
          <div className="v2-trio">
            <div className="v2-card"><b>01</b><h3>A named person replies</h3><p>You share who is travelling and when. A member of the team writes back to discuss it.</p></div>
            <div className="v2-card"><b>02</b><h3>Based in Asmara</h3><p>{BRAND.addressLine1}, {BRAND.city}.</p></div>
            <div className="v2-card"><b>03</b><h3>Clear about what is confirmed</h3><p>Itinerary, inclusions and travel requirements are stated plainly and checked with you before you decide.</p></div>
          </div>
        </div>
      </section>

      <section className="v2-journey" id="journey">
        <div className="v2-wrap v2-route">
          <div>
            <p className="v2-kick">The journey</p>
            <h2>Asmara <em>to Massawa</em></h2>
            <p className="v2-lead">The road leaves the high plateau and descends toward the Red Sea coast. The route below is an outline for discussion, not a fixed itinerary.</p>
            <ul className="v2-stops">
              <li>Asmara<small>Modernist city on the plateau</small></li>
              <li>The escarpment road<small>Switchbacks down to the lowlands</small></li>
              <li>Massawa<small>Port city on the Red Sea</small></li>
            </ul>
            <a href="#enquire" className="v2-btn" style={{ marginTop: 10 }}>Ask about this journey →</a>
          </div>
          <div className="v2-ph" role="img" aria-label="Concept image of the road from the plateau toward the coast">
            <span className="v2-tag" style={{ left: 14, right: 'auto', bottom: 14 }}>Concept image</span>
          </div>
        </div>
      </section>

      <section>
        <div className="v2-wrap">
          <p className="v2-kick">How it works</p>
          <h2>Four steps, <em>one conversation.</em></h2>
          <div className="v2-steps">
            <div className="v2-step"><i>1</i><h3>Enquire</h3><p>Tell us who is travelling and roughly when.</p></div>
            <div className="v2-step"><i>2</i><h3>Talk</h3><p>We reply personally and ask what matters to you.</p></div>
            <div className="v2-step"><i>3</i><h3>Confirm</h3><p>We agree the plan and the details together.</p></div>
            <div className="v2-step"><i>4</i><h3>Travel</h3><p>You go with a plan you understand.</p></div>
          </div>
          <div className="v2-gal" aria-hidden="true">
            <div style={{ backgroundImage: 'url(/v2/B1.jpg)' }} />
            <div style={{ backgroundImage: 'url(/v2/land_hero.jpg)' }} />
            <div style={{ backgroundImage: 'url(/v2/land_tall.jpg)' }} />
          </div>
        </div>
      </section>

      <section className="v2-contact" id="enquire">
        <div className="v2-wrap v2-two">
          <div>
            <p className="v2-kick">Talk to us</p>
            <h2>Start with a <em>conversation.</em></h2>
            <p className="v2-lead">No booking, no payment. Tell us a little and we will reply.</p>
            <p className="v2-ph2">
              Office: {BRAND.phoneOffice}<br />
              Mobile and WhatsApp: {BRAND.phoneMobile}<br />
              Email: {BRAND.email}<br />
              {BRAND.addressLine1}, {BRAND.city}
            </p>
          </div>
          <V2EnquiryForm />
        </div>
      </section>

      <footer className="v2-foot">
        <b>Amanuel Travel</b><br />{BRAND.city}
        <nav aria-label="Footer">
          <Link href="/packages">Journeys</Link><Link href="/services">Services</Link><Link href="/about">About</Link>
          <Link href="/blog">Stories</Link><Link href="/faq">Questions</Link><Link href="/contact">Contact</Link>
          <Link href="/policies/privacy">Privacy</Link><Link href="/policies/terms">Terms</Link>
        </nav>
        <span className="v2-note">Pictures marked as concept images are artwork, not photographs.</span>
      </footer>
    </main>
  )
}
