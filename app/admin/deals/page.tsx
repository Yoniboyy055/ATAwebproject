'use client'

import { useCallback, useEffect, useState } from 'react'

interface Deal {
  id: string
  title: string
  description: string | null
  price: number | null
  currency: string
  endsAt: string | null
  image: string | null
  tour: string | null
  active: boolean
}

const navy = '#0A1628'
const gold = '#C9A84C'

const input: React.CSSProperties = {
  width: '100%', padding: '9px 12px', border: '1px solid #e2e8f0', borderRadius: 8,
  fontSize: 14, fontFamily: 'inherit', color: navy, boxSizing: 'border-box',
}
const label: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 4,
  textTransform: 'uppercase', letterSpacing: '0.05em',
}

const EMPTY = { title: '', description: '', price: '', currency: 'USD', endsAt: '', tour: '', image: '', active: true }
type Form = typeof EMPTY

// Shrinks a photo in the browser so it stays small on cheap phones and
// in the database: longest side 900 px, JPEG quality 0.72.
function shrinkPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.72))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a picture.')) }
    img.src = url
  })
}

function status(d: Deal) {
  if (!d.active) return { text: 'Hidden', bg: '#f1f5f9', color: '#64748b' }
  if (d.endsAt && new Date(d.endsAt) < new Date()) return { text: 'Ended', bg: '#fee2e2', color: '#b91c1c' }
  return { text: 'Live', bg: '#d1fae5', color: '#047857' }
}

export default function DealsAdminPage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<Form>({ ...EMPTY })
  const [editing, setEditing] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/admin/deals')
    if (res.ok) setDeals((await res.json()).deals || [])
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const startNew = () => { setForm({ ...EMPTY }); setEditing(null); setShowForm(true); setMessage('') }
  const startEdit = (d: Deal) => {
    setForm({
      title: d.title, description: d.description || '', price: d.price == null ? '' : String(d.price),
      currency: d.currency, endsAt: d.endsAt ? d.endsAt.slice(0, 10) : '', tour: d.tour || '',
      image: d.image || '', active: d.active,
    })
    setEditing(d.id); setShowForm(true); setMessage('')
  }

  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    try { setForm((x) => ({ ...x, image: '' })); const data = await shrinkPhoto(f); setForm((x) => ({ ...x, image: data })) }
    catch (err) { setMessage(err instanceof Error ? err.message : 'Something went wrong') }
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true); setMessage('')
    const res = await fetch(editing ? `/api/admin/deals/${editing}` : '/api/admin/deals', {
      method: editing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    if (!res.ok) { setMessage((await res.json().catch(() => ({}))).error || 'Could not save the deal.'); return }
    setShowForm(false); setEditing(null); setMessage('Saved. The showroom shows it now.')
    load()
  }

  const toggle = async (d: Deal) => {
    await fetch(`/api/admin/deals/${d.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !d.active }) })
    load()
  }
  const remove = async (d: Deal) => {
    if (!window.confirm(`Delete the deal "${d.title}"? This cannot be undone.`)) return
    await fetch(`/api/admin/deals/${d.id}`, { method: 'DELETE' })
    load()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: navy, margin: '0 0 4px' }}>Deals</h1>
          <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>Live offers shown in the showroom. A deal disappears by itself after its end date.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <a href="/showroom" target="_blank" rel="noreferrer" style={{ padding: '10px 16px', borderRadius: 8, border: `1px solid ${navy}`, color: navy, fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>Open the showroom</a>
          <button onClick={startNew} style={{ padding: '10px 16px', borderRadius: 8, border: 0, background: gold, color: navy, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>+ New deal</button>
        </div>
      </div>

      {message && <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 8, background: '#f8fafc', color: navy, fontSize: 14 }}>{message}</div>}

      {showForm && (
        <form onSubmit={save} style={{ background: '#fff', borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: '0 1px 3px rgba(0,0,0,.08)', display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
          <div style={{ gridColumn: '1/-1' }}>
            <label style={label} htmlFor="d-title">Title</label>
            <input id="d-title" style={input} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Massawa weekend, 2 nights" />
          </div>
          <div>
            <label style={label} htmlFor="d-price">Price</label>
            <input id="d-price" style={input} inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Leave empty for 'Ask us'" />
          </div>
          <div>
            <label style={label} htmlFor="d-cur">Currency</label>
            <select id="d-cur" style={input} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
              <option>USD</option><option>ERN</option><option>EUR</option><option>CAD</option><option>GBP</option>
            </select>
          </div>
          <div>
            <label style={label} htmlFor="d-end">Ends on</label>
            <input id="d-end" type="date" style={input} value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
          </div>
          <div>
            <label style={label} htmlFor="d-tour">Tour (optional)</label>
            <input id="d-tour" style={input} value={form.tour} onChange={(e) => setForm({ ...form, tour: e.target.value })} placeholder="Asmara to Massawa" />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label style={label} htmlFor="d-desc">Short description</label>
            <textarea id="d-desc" style={{ ...input, minHeight: 80 }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is included, in one or two lines" />
          </div>
          <div style={{ gridColumn: '1/-1', display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <label style={label} htmlFor="d-photo">Photo</label>
              <input id="d-photo" type="file" accept="image/*" onChange={onPhoto} />
            </div>
            {form.image && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.image} alt="Deal photo preview" style={{ height: 80, borderRadius: 8 }} />
                <button type="button" onClick={() => setForm({ ...form, image: '' })} style={{ border: 0, background: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 13 }}>Remove photo</button>
              </>
            )}
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, color: navy, marginLeft: 'auto' }}>
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Show in the showroom
            </label>
          </div>
          <div style={{ gridColumn: '1/-1', display: 'flex', gap: 10 }}>
            <button type="submit" disabled={saving} style={{ padding: '10px 18px', borderRadius: 8, border: 0, background: navy, color: '#fff', fontWeight: 600, cursor: 'pointer' }}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Add deal'}</button>
            <button type="button" onClick={() => setShowForm(false)} style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', color: navy, cursor: 'pointer' }}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p style={{ color: '#64748b' }}>Loading…</p>
      ) : deals.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 12, padding: 32, textAlign: 'center', color: '#64748b' }}>No deals yet. Press &ldquo;+ New deal&rdquo; to add the first one.</div>
      ) : (
        <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' }}>
          {deals.map((d) => {
            const s = status(d)
            return (
              <div key={d.id} style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,.08)' }}>
                <div style={{ height: 130, background: d.image ? `center/cover url(${d.image})` : '#e2e8f0' }} />
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ color: navy }}>{d.title}</strong>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: s.bg, color: s.color, whiteSpace: 'nowrap' }}>{s.text}</span>
                  </div>
                  <p style={{ margin: '6px 0', fontSize: 14, color: '#475569' }}>
                    {d.price == null ? 'Price: ask us' : `${d.currency} ${d.price.toLocaleString()}`}
                    {d.endsAt ? ` · ends ${new Date(d.endsAt).toLocaleDateString()}` : ''}
                  </p>
                  <div style={{ display: 'flex', gap: 12, fontSize: 13 }}>
                    <button onClick={() => startEdit(d)} style={{ border: 0, background: 'none', color: navy, fontWeight: 600, cursor: 'pointer', padding: 0 }}>Edit</button>
                    <button onClick={() => toggle(d)} style={{ border: 0, background: 'none', color: navy, cursor: 'pointer', padding: 0 }}>{d.active ? 'Hide' : 'Show'}</button>
                    <button onClick={() => remove(d)} style={{ border: 0, background: 'none', color: '#b91c1c', cursor: 'pointer', padding: 0 }}>Delete</button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
