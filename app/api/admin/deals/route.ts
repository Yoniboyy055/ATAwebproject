import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cleanDealInput } from '@/lib/deals'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  const deals = await prisma.deal.findMany({ orderBy: [{ active: 'desc' }, { endsAt: 'asc' }, { createdAt: 'desc' }] })
  return NextResponse.json({ deals })
}

export async function POST(req: NextRequest) {
  const parsed = cleanDealInput(await req.json())
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 })
  const deal = await prisma.deal.create({ data: { ...parsed.data, title: parsed.data.title as string } })
  return NextResponse.json({ success: true, deal }, { status: 201 })
}
