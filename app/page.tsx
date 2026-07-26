
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import Post from '@/components/Post'

export default async function Home() {
  const tokenUser = await getCurrentUser()

  const posts = await prisma.post.findMany({
    take: 20,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, username: true, name: true, avatar: true } },
      _count: { select: { likes: true, comments: true } },
      likes: tokenUser ? { where: { userId: tokenUser.userId }, select: { id: true } } : false,
    },
  })

  const postsWithLikeStatus = posts.map((p: any) => ({
    ...p,
    likedByMe: tokenUser ? (p.likes as { id: string }[]).length > 0 : false,
    likes: undefined,
  }))

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      {postsWithLikeStatus.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">Henuz paylasim yok</p>
          <p className="text-gray-400 mt-2">Ilk paylasimi sen yap!</p>
        </div>
      ) : (
        <div className="space-y-8">
          {postsWithLikeStatus.map((post: any) => (
            <Post key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
