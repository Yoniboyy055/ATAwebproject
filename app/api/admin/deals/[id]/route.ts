import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cleanDealInput } from '@/lib/deals'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const parsed = cleanDealInput(await req.json(), true)
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 })
  const deal = await prisma.deal.update({ where: { id: params.id }, data: parsed.data })
  return NextResponse.json({ success: true, deal })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.deal.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
