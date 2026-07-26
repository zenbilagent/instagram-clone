
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(_req: Request, { params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const tokenUser = await getCurrentUser()

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      name: true,
      bio: true,
      avatar: true,
      createdAt: true,
      posts: {
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { likes: true, comments: true } },
          likes: tokenUser ? { where: { userId: tokenUser.userId }, select: { id: true } } : false,
        },
      },
      _count: { select: { posts: true } },
    },
  })

  if (!user) {
    return NextResponse.json({ error: 'Kullanici bulunamadi' }, { status: 404 })
  }

  const isMe = tokenUser?.userId === user.id

  return NextResponse.json({
    ...user,
    posts: user.posts.map((p: any) => ({
      ...p,
      likedByMe: tokenUser ? (p.likes as { id: string }[]).length > 0 : false,
      likes: undefined,
    })),
    isMe,
  })
}
