
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signToken } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const { email, username, password, name } = await req.json()

    if (!email || !username || !password) {
      return NextResponse.json({ error: 'Email, kullanici adi ve sifre zorunlu' }, { status: 400 })
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] }
    })
    if (existing) {
      return NextResponse.json({ error: 'Bu email veya kullanici adi zaten kullaniliyor' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { email, username, password: hashedPassword, name: name || username }
    })

    const token = signToken({ userId: user.id, email: user.email })
    const res = NextResponse.json({ user: { id: user.id, username: user.username, name: user.name } })
    res.cookies.set('token', token, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7, path: '/' })
    return res
  } catch (error) {
    console.error('Register hatasi:', error)
    return NextResponse.json({ error: 'Sunucu hatasi' }, { status: 500 })
  }
}
