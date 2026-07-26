
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const tokenUser = await getCurrentUser()
  if (!tokenUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const post = await prisma.post.findUnique({ where: { id } })
  if (!post) {
    return NextResponse.json({ error: 'Post bulunamadi' }, { status: 404 })
  }
  if (post.userId !== tokenUser.userId) {
    return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 })
  }

  await prisma.post.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
