
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function POST(_req: Request, { params }: { params: Promise<{ postId: string }> }) {
  const tokenUser = await getCurrentUser()
  if (!tokenUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { postId } = await params

  try {
    const like = await prisma.like.create({
      data: { userId: tokenUser.userId, postId },
    })
    return NextResponse.json(like, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Zaten begendin' }, { status: 409 })
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ postId: string }> }) {
  const tokenUser = await getCurrentUser()
  if (!tokenUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { postId } = await params

  await prisma.like.deleteMany({
    where: { userId: tokenUser.userId, postId },
  })
  return NextResponse.json({ success: true })
}
