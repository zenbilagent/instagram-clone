import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

// Import aninda okunmaz: next build sirasinda env yok, modul govdesinde
// throw etmek "Failed to collect page data" ile build'i dusurur.
function getSecretKey(): string {
  const secret = process.env.AUTH_SECRET
  if (!secret) throw new Error('AUTH_SECRET tanimli degil')
  return secret
}

export interface TokenPayload {
  userId: string
  email: string
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, getSecretKey(), { expiresIn: '7d' })
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, getSecretKey()) as TokenPayload
  return decoded
}

export async function getCurrentUser(): Promise<TokenPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) return null
  try {
    return verifyToken(token)
  } catch {
    return null
  }
}

export async function requireAuth(): Promise<TokenPayload> {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}
