import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

const SECRET_KEY: string = process.env.AUTH_SECRET ?? (() => {
  throw new Error('AUTH_SECRET tanimli degil')
})()

export interface TokenPayload {
  userId: string
  email: string
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET_KEY, { expiresIn: '7d' })
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, SECRET_KEY) as TokenPayload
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
