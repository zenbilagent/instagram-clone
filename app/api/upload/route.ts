
import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getPresignedUploadUrl } from '@/lib/s3'

export async function POST(req: Request) {
  const tokenUser = await getCurrentUser()
  if (!tokenUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { filename, contentType } = await req.json()
  if (!filename || !contentType) {
    return NextResponse.json({ error: 'filename ve contentType zorunlu' }, { status: 400 })
  }

  const { uploadUrl, publicFileUrl } = await getPresignedUploadUrl(filename, contentType)
  return NextResponse.json({ uploadUrl, publicFileUrl })
}
