
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const tokenUser = await getCurrentUser()
  if (!tokenUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: tokenUser.userId },
    select: { id: true, email: true, username: true, name: true, bio: true, avatar: true, createdAt: true }
  })

  if (!user) {
    return NextResponse.json({ error: 'Kullanici bulunamadi' }, { status: 404 })
  }

  return NextResponse.json(user)
}
