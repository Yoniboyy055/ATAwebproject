import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { BRAND, packages as defaultPackages } from '@/lib/config'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const contact = {
  name: BRAND.name,
  mobile: BRAND.phoneMobile,
  office: BRAND.phoneOffice,
  whatsapp: BRAND.whatsappNumber,
  email: BRAND.email,
  address: `${BRAND.addressLine1}, ${BRAND.city}`,
}

// Public showroom data: live deals and tours. The showroom saves this on the
// phone so it still opens with no internet. If the database can't be reached,
// it still answers with the contact details and the standard tours.
export async function GET() {
  const now = new Date()
  try {
    const [deals, pkgs] = await Promise.all([
      prisma.deal.findMany({
        where: { active: true, OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        orderBy: [{ endsAt: 'asc' }, { createdAt: 'desc' }],
        take: 24,
      }),
      prisma.package.findMany({ orderBy: [{ recommended: 'desc' }, { createdAt: 'asc' }], take: 24 }),
    ])
    const lastEdit = [...deals, ...pkgs].reduce<Date | null>((m, r) => (!m || r.updatedAt > m ? r.updatedAt : m), null)
    return NextResponse.json(
      {
        updatedAt: (lastEdit ?? now).toISOString(),
        contact,
        deals: deals.map((d) => ({ id: d.id, title: d.title, description: d.description, price: d.price, currency: d.currency, endsAt: d.endsAt, image: d.image, tour: d.tour })),
        tours: pkgs.map((p) => ({ id: p.id, title: p.title, type: p.type, description: p.description, price: p.price, includes: p.includes, recommended: p.recommended })),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('Showroom data unavailable:', error)
    return NextResponse.json(
      {
        updatedAt: now.toISOString(),
        contact,
        deals: [],
        tours: defaultPackages.map((p) => ({ id: p.id, title: p.title, type: p.type, description: null, price: null, includes: p.includes, recommended: p.recommended })),
        partial: true,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
