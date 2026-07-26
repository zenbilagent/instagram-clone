
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import Link from 'next/link'
import Post from '@/components/Post'

interface ProfilePageProps {
  params: Promise<{ username: string }>
}

export default async function Profile({ params }: ProfilePageProps) {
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
          user: { select: { id: true, username: true, name: true, avatar: true } },
          _count: { select: { likes: true, comments: true } },
          likes: tokenUser ? { where: { userId: tokenUser.userId }, select: { id: true } } : false,
        },
      },
      _count: { select: { posts: true } },
    },
  })

  if (!user) {
    notFound()
  }

  const isMe = tokenUser?.userId === user.id

  const postsWithLikeStatus = user.posts.map((p: any) => ({
    ...p,
    likedByMe: tokenUser ? (p.likes as { id: string }[]).length > 0 : false,
    likes: undefined,
  }))

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <div className="flex items-start gap-6">
          <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-5xl font-bold flex-shrink-0">
            {user.name?.[0]?.toUpperCase() || user.username[0].toUpperCase()}
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold">{user.name || user.username}</h1>
              {isMe && (
                <Link
                  href="/profile/edit"
                  className="text-purple-600 hover:underline text-sm"
                >
                  Profili Duzenle
                </Link>
              )}
            </div>

            <div className="flex gap-6 mb-4">
              <div>
                <span className="font-bold">{user._count.posts}</span>{' '}
                <span className="text-gray-600">paylasim</span>
              </div>
            </div>

            <p className="text-gray-700">@{user.username}</p>

            {user.bio && (
              <p className="text-gray-700 mt-2">{user.bio}</p>
            )}

            <p className="text-gray-400 text-sm mt-2">
              Katilim: {new Date(user.createdAt).toLocaleDateString('tr-TR')}
            </p>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-4">Paylasimlar</h2>

      {postsWithLikeStatus.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">Henuz paylasim yok</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {postsWithLikeStatus.map((post: any) => (
            <Post key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
