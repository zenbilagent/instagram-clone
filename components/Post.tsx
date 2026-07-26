
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface PostProps {
  post: {
    id: string
    imageUrl: string
    content: string | null
    createdAt: string | Date
    user: {
      id: string
      username: string
      name: string | null
      avatar: string | null
    }
    _count: {
      likes: number
      comments: number
    }
    likedByMe: boolean
  }
}

export default function Post({ post }: PostProps) {
  const router = useRouter()
  const [liked, setLiked] = useState(post.likedByMe)
  const [likesCount, setLikesCount] = useState(post._count.likes)
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [commentText, setCommentText] = useState('')

  const handleLike = async () => {
    try {
      if (liked) {
        await fetch(`/api/likes/${post.id}`, { method: 'DELETE' })
        setLiked(false)
        setLikesCount(c => c - 1)
      } else {
        await fetch(`/api/likes/${post.id}`, { method: 'POST' })
        setLiked(true)
        setLikesCount(c => c + 1)
      }
    } catch (error) {
      console.error('Like hatasi:', error)
    }
  }

  const loadComments = async () => {
    if (!showComments) {
      const res = await fetch(`/api/comments/${post.id}`)
      const data = await res.json()
      setComments(data)
    }
    setShowComments(!showComments)
  }

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return

    try {
      const res = await fetch(`/api/comments/${post.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentText }),
      })
      const comment = await res.json()
      setComments([comment, ...comments])
      setCommentText('')
    } catch (error) {
      console.error('Yorum hatasi:', error)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
          {post.user.name?.[0]?.toUpperCase() || post.user.username[0].toUpperCase()}
        </div>
        <Link href={`/profile/${post.user.username}`} className="font-semibold text-gray-900 hover:text-gray-700">
          {post.user.name || post.user.username}
        </Link>
      </div>

      <div className="aspect-square bg-gray-100">
        <img
          src={post.imageUrl}
          alt={post.content || 'Post'}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center gap-4">
          <button
            onClick={handleLike}
            className={`text-2xl ${liked ? 'text-red-500' : 'text-gray-700 hover:text-gray-900'}`}
          >
            {liked ? '❤️' : '🤍'}
          </button>
          <button onClick={loadComments} className="text-2xl text-gray-700 hover:text-gray-900">
            💬
          </button>
        </div>

        <p className="font-semibold">{likesCount} begeni</p>

        {post.content && (
          <p className="text-gray-900">
            <Link href={`/profile/${post.user.username}`} className="font-semibold mr-2">
              {post.user.username}
            </Link>
            {post.content}
          </p>
        )}

        {post._count.comments > 0 && !showComments && (
          <button onClick={loadComments} className="text-gray-500 text-sm">
            {post._count.comments} yorumun tumunu gor
          </button>
        )}

        <p className="text-gray-400 text-xs">
          {new Date(post.createdAt).toLocaleDateString('tr-TR')}
        </p>

        {showComments && (
          <div className="space-y-2 pt-2 border-t">
            {comments.map((comment: any) => (
              <div key={comment.id} className="text-sm">
                <Link href={`/profile/${comment.user.username}`} className="font-semibold mr-2">
                  {comment.user.username}
                </Link>
                {comment.content}
              </div>
            ))}

            <form onSubmit={handleComment} className="flex gap-2 mt-4">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Yorum ekle..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="text-purple-600 font-semibold disabled:opacity-50"
              >
                Paylas
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
