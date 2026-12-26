// Shared checks for deal input from the admin.
const MAX_IMAGE_CHARS = 400_000 // about 300 KB; the admin shrinks photos well below this

type DealData = {
  title?: string
  description?: string | null
  price?: number | null
  currency?: string
  endsAt?: Date | null
  image?: string | null
  tour?: string | null
  active?: boolean
}

export function cleanDealInput(body: Record<string, unknown>, partial = false): { data: DealData } | { error: string } {
  const data: DealData = {}
  if (!partial || body.title !== undefined) {
    const title = String(body.title ?? '').trim()
    if (!title) return { error: 'A deal needs a title.' }
    data.title = title.slice(0, 120)
  }
  if (body.description !== undefined) data.description = String(body.description || '').trim().slice(0, 600) || null
  if (body.price !== undefined) {
    if (body.price === '' || body.price === null) data.price = null
    else {
      const n = Number(body.price)
      if (!Number.isFinite(n) || n < 0) return { error: 'The price must be a number.' }
      data.price = n
    }
  }
  if (body.currency !== undefined) data.currency = String(body.currency || 'USD').trim().toUpperCase().slice(0, 4) || 'USD'
  if (body.endsAt !== undefined) {
    if (!body.endsAt) data.endsAt = null
    else {
      const d = new Date(String(body.endsAt))
      if (isNaN(d.getTime())) return { error: 'The end date is not a valid date.' }
      d.setHours(23, 59, 59, 0)
      data.endsAt = d
    }
  }
  if (body.image !== undefined) {
    const img = body.image ? String(body.image) : null
    if (img && !/^data:image\/(jpeg|png|webp);base64,/.test(img)) return { error: 'The photo must be a JPEG, PNG or WebP picture.' }
    if (img && img.length > MAX_IMAGE_CHARS) return { error: 'The photo is too large. Please pick a smaller one.' }
    data.image = img
  }
  if (body.tour !== undefined) data.tour = String(body.tour || '').trim().slice(0, 120) || null
  if (body.active !== undefined) data.active = Boolean(body.active)
  return { data }
}
