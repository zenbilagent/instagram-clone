
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '12')
  const skip = (page - 1) * limit

  const tokenUser = await getCurrentUser()

  const posts = await prisma.post.findMany({
    skip,
    take: limit,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, username: true, name: true, avatar: true } },
      _count: { select: { likes: true, comments: true } },
      likes: tokenUser ? { where: { userId: tokenUser.userId }, select: { id: true } } : false,
    },
  })

  const total = await prisma.post.count()

  return NextResponse.json({
    posts: posts.map((p: any) => ({
      ...p,
      likedByMe: tokenUser ? (p.likes as { id: string }[]).length > 0 : false,
      likes: undefined,
    })),
    total,
    page,
    hasMore: skip + posts.length < total,
  })
}

export async function POST(req: Request) {
  const tokenUser = await getCurrentUser()
  if (!tokenUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { imageUrl, content } = await req.json()
  if (!imageUrl) {
    return NextResponse.json({ error: 'Resim zorunlu' }, { status: 400 })
  }

  const post = await prisma.post.create({
    data: {
      imageUrl,
      content: content || null,
      userId: tokenUser.userId,
    },
    include: {
      user: { select: { id: true, username: true, name: true, avatar: true } },
      _count: { select: { likes: true, comments: true } },
    },
  })

  return NextResponse.json({ ...post, likedByMe: false }, { status: 201 })
}
