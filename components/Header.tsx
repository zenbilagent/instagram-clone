
'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { TokenPayload } from '@/lib/auth'

interface HeaderProps {
  user: TokenPayload | null
}

export default function Header({ user }: HeaderProps) {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.refresh()
    router.push('/login')
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
          Instagram
        </Link>

        <nav className="flex items-center gap-6">
          {user ? (
            <>
              <Link href="/" className="text-gray-700 hover:text-gray-900">
                Ana Sayfa
              </Link>
              <Link href="/upload" className="text-gray-700 hover:text-gray-900">
                Paylas
              </Link>
              <Link href={`/profile/${user.email.split('@')[0]}`} className="text-gray-700 hover:text-gray-900">
                Profil
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-700 hover:text-gray-900"
              >
                Cikis
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-700 hover:text-gray-900">
                Giris Yap
              </Link>
              <Link href="/register" className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:opacity-90">
                Kayit Ol
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
