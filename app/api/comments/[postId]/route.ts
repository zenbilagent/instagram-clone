
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(_req: Request, { params }: { params: Promise<{ postId: string }> }) {
  const { postId } = await params

  const comments = await prisma.comment.findMany({
    where: { postId },
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, username: true, name: true, avatar: true } },
    },
  })

  return NextResponse.json(comments)
}

export async function POST(req: Request, { params }: { params: Promise<{ postId: string }> }) {
  const tokenUser = await getCurrentUser()
  if (!tokenUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { postId } = await params
  const { content } = await req.json()

  if (!content || !content.trim()) {
    return NextResponse.json({ error: 'Yorum bos olamaz' }, { status: 400 })
  }

  const comment = await prisma.comment.create({
    data: {
      content: content.trim(),
      userId: tokenUser.userId,
      postId,
    },
    include: {
      user: { select: { id: true, username: true, name: true, avatar: true } },
    },
  })

  return NextResponse.json(comment, { status: 201 })
}
