'use client'

import { useState } from 'react'

export default function V2EnquiryForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [form, setForm] = useState({ name: '', reach: '', trip: '' })

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('sending')
    const isEmail = form.reach.includes('@')
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: isEmail ? 'not given' : form.reach,
          email: isEmail ? form.reach : 'not-given@offline.local',
          service: 'Journey enquiry (homepage)',
          details: form.trip,
        }),
      })
      setState(res.ok ? 'sent' : 'error')
    } catch {
      setState('error')
    }
  }

  return (
    <form className="v2-form" onSubmit={onSubmit}>
      <label htmlFor="v2-name">Your name</label>
      <input id="v2-name" name="name" className="v2-f" required value={form.name} onChange={onChange} autoComplete="name" />
      <label htmlFor="v2-reach">How should we reach you? (email or WhatsApp)</label>
      <input id="v2-reach" name="reach" className="v2-f" required value={form.reach} onChange={onChange} />
      <label htmlFor="v2-trip">Who is travelling, and roughly when?</label>
      <textarea id="v2-trip" name="trip" className="v2-f" rows={3} value={form.trip} onChange={onChange} />
      <button type="submit" className="v2-btn" style={{ justifySelf: 'start' }} disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send my enquiry →'}
      </button>
      {state === 'sent' && <p className="v2-msg" style={{ color: '#2f6b3a' }}>Thank you. Your enquiry is saved and a person will reply.</p>}
      {state === 'error' && <p className="v2-msg" style={{ color: '#9b2c2c' }}>That did not send. Please check your name and contact, then try again.</p>}
    </form>
  )
}
