
import { S3Client, PutObjectCommand, CreateBucketCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const endpoint = process.env.S3_ENDPOINT || 'http://localhost:9000'
const publicUrl = process.env.S3_PUBLIC_URL || 'http://localhost:9000'
const bucket = process.env.S3_BUCKET || 'instagram-clone-files'

export const s3Client = new S3Client({
  region: 'us-east-1',
  endpoint,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || '',
    secretAccessKey: process.env.S3_SECRET_KEY || '',
  },
  forcePathStyle: true,
})

// Bucket var mi kontrol et, yoksa olustur
async function ensureBucket() {
  try {
    await s3Client.send(new CreateBucketCommand({ Bucket: bucket }))
    console.log(`Bucket olusturuldu: ${bucket}`)
  } catch (e: unknown) {
    const err = e as { Code?: string; name?: string }
    if (err.Code === 'BucketAlreadyOwnedByYou' || err.name === 'BucketAlreadyOwnedByYou') {
      // Tamam, zaten var
    } else {
      console.warn('Bucket kontrol hatasi:', err)
    }
  }
}

// Baslangicta bucket'i garantiye al
ensureBucket().catch(() => {})

export async function uploadFile(buffer: Buffer, filename: string, contentType: string): Promise<string> {
  const key = `uploads/${Date.now()}-${filename}`
  await s3Client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  }))
  return `${publicUrl}/${bucket}/${key}`
}

export async function getPresignedUploadUrl(filename: string, contentType: string) {
  const key = `uploads/${Date.now()}-${filename}`
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  })
  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 })
  const publicFileUrl = `${publicUrl}/${bucket}/${key}`
  return { uploadUrl: url, publicFileUrl }
}
