import { createHash } from 'node:crypto';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Cloudflare R2 (API S3) para os comprovantes de pagamento. As credenciais
// ficam só no servidor (.env.local / variáveis da Vercel); o navegador recebe
// apenas URLs pré-assinadas de curta duração.

type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
};

function r2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET?.trim();
  // Bucket é só o nome; URL de endpoint aqui dentro é erro de configuração.
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || bucket.includes('://') || bucket.includes('/')) {
    return null;
  }
  return { accountId, accessKeyId, secretAccessKey, bucket };
}

export function r2Configured() {
  return r2Config() !== null;
}

function client(config: R2Config) {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  });
}

// URL de PUT válida por 10 minutos, restrita a um único objeto.
export async function createReceiptUploadUrl(objectKey: string, contentType: string) {
  const config = r2Config();
  if (!config) return null;
  const url = await getSignedUrl(
    client(config),
    new PutObjectCommand({ Bucket: config.bucket, Key: objectKey, ContentType: contentType }),
    { expiresIn: 600 },
  );
  return { url, objectKey };
}

export async function headReceiptObject(objectKey: string) {
  const config = r2Config();
  if (!config) return null;
  try {
    const head = await client(config).send(
      new HeadObjectCommand({ Bucket: config.bucket, Key: objectKey }),
    );
    return { contentType: head.ContentType ?? '', size: head.ContentLength ?? 0 };
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
    const name = (error as { name?: string })?.name;
    if (status === 404 || name === 'NotFound' || name === 'NoSuchKey') return null;
    throw error;
  }
}

export async function hashReceiptObject(objectKey: string): Promise<string | null> {
  const config = r2Config();
  if (!config) return null;
  const response = await client(config).send(
    new GetObjectCommand({ Bucket: config.bucket, Key: objectKey }),
  );
  if (!response.Body) return null;
  const bytes = await response.Body.transformToByteArray();
  return createHash('sha256').update(bytes).digest('hex');
}

export async function deleteReceiptObject(objectKey: string): Promise<void> {
  const config = r2Config();
  if (!config) return;
  try {
    await client(config).send(new DeleteObjectCommand({ Bucket: config.bucket, Key: objectKey }));
  } catch {
    // limpeza é best-effort
  }
}
