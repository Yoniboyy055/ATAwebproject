import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isOfflineMode } from '@/lib/offline'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * Online: legacy booking execution stays unavailable (WP-02). Test requests
 * use /api/ata/requests and never confirm a booking.
 *
 * Offline handover mode: the request is saved as a BookingRequest so it shows
 * in the admin under Bookings. No email, SMS, PDF or payment is attempted.
 */
export async function POST(req: NextRequest) {
  if (!isOfflineMode()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  try {
    const b = await req.json()
    if (!b.fullName?.trim() || !b.phone?.trim() || !b.fromCity?.trim() || !b.toCity?.trim()) {
      return NextResponse.json({ ok: false, error: 'Please fill in name, phone, from and to.' }, { status: 400 })
    }
    const passengers = Math.max(1, Math.min(50, parseInt(String(b.passengers || 1), 10) || 1))
    const toDate = (v?: string) => (v ? new Date(v) : null)
    const saved = await prisma.bookingRequest.create({
      data: {
        tripType: b.tripType === 'round-trip' ? 'round-trip' : 'one-way',
        passengers,
        fromCity: String(b.fromCity).trim(),
        toCity: String(b.toCity).trim(),
        departDate: toDate(b.departDate),
        returnDate: toDate(b.returnDate),
        fullName: String(b.fullName).trim(),
        phone: String(b.phone).trim(),
        email: b.email?.trim() || null,
        notes: b.notes?.trim() || null,
        contactMethod: ['whatsapp', 'phone', 'email'].includes(b.contactMethod) ? b.contactMethod : 'phone',
      },
    })
    return NextResponse.json({ ok: true, id: saved.id, emailSent: false, smsSent: false })
  } catch (err) {
    console.error('[booking] offline save failed:', err)
    return NextResponse.json({ ok: false, error: 'Could not save the request.' }, { status: 500 })
  }
}
