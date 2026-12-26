import { NextRequest, NextResponse } from 'next/server'
import { scryptSync, timingSafeEqual } from 'crypto'
import { generateAdminToken } from '@/lib/admin-auth'

const COOKIE = 'ata-admin'
const MAX_AGE = 7 * 24 * 60 * 60

export const runtime = 'nodejs'

// ADMIN_PASSWORD_HASH format: scrypt:<salt hex>:<hash hex> (64-byte key).
// The offline package writes it when the owner creates a password on first run.
function passwordMatches(password: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH
  if (stored) {
    const [kind, salt, hash] = stored.split(':')
    if (kind !== 'scrypt' || !salt || !hash) return false
    const expected = Buffer.from(hash, 'hex')
    const actual = scryptSync(password, Buffer.from(salt, 'hex'), expected.length)
    return expected.length > 0 && timingSafeEqual(actual, expected)
  }
  const plain = process.env.ADMIN_PASSWORD
  if (!plain) return false
  const a = Buffer.from(password), b = Buffer.from(plain)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json()
    // No built-in default: without ADMIN_PASSWORD_HASH or ADMIN_PASSWORD set,
    // nobody can sign in.
    if (!password || typeof password !== 'string' || !passwordMatches(password)) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 })
    }

    const token = await generateAdminToken()
    const res = NextResponse.json({ ok: true })
    res.cookies.set(COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production' && process.env.ATA_OFFLINE_MODE !== 'true',
      sameSite: 'lax',
      maxAge: MAX_AGE,
      path: '/',
    })
    return res
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(COOKIE, '', { httpOnly: true, maxAge: 0, path: '/' })
  return res
}
