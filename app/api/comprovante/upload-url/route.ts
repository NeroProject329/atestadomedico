import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { onlyDigits } from '../../../lib/aven';
import { createReceiptUploadUrl, r2Configured } from '../../../lib/r2';

// O SDK da AWS faz assinatura local (sem rede) — runtime Node por garantia.
export const runtime = 'nodejs';

const ALLOWED = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['application/pdf', 'pdf'],
]);

const MAX_BYTES = 10 * 1024 * 1024;

// Emite a URL pré-assinada de PUT (10 min) para o navegador enviar o
// comprovante direto ao R2. A imagem nunca passa por esta função.
export async function POST(request: Request) {
  let body: { taxId?: unknown; externalRef?: unknown; contentType?: unknown; size?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const taxId = onlyDigits(String(body?.taxId ?? ''));
  if (taxId.length !== 11 && taxId.length !== 14) {
    return NextResponse.json({ error: 'CPF/CNPJ inválido.' }, { status: 400 });
  }

  const contentType = typeof body?.contentType === 'string' ? body.contentType : '';
  const ext = ALLOWED.get(contentType);
  if (!ext) {
    return NextResponse.json(
      { error: 'Tipo de arquivo não suportado. Envie imagem (JPG, PNG, WebP) ou PDF.' },
      { status: 400 },
    );
  }

  const size = Number(body?.size);
  if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) {
    return NextResponse.json({ error: 'Arquivo inválido ou maior que 10 MB.' }, { status: 400 });
  }

  if (!r2Configured()) {
    return NextResponse.json({ error: 'Armazenamento de comprovantes não configurado.' }, { status: 503 });
  }

  const ref =
    typeof body?.externalRef === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(body.externalRef)
      ? body.externalRef
      : 'geral';
  const objectKey = `comprovantes/${ref}/${randomUUID()}.${ext}`;

  try {
    const signed = await createReceiptUploadUrl(objectKey, contentType);
    if (!signed) {
      return NextResponse.json({ error: 'Armazenamento de comprovantes não configurado.' }, { status: 503 });
    }
    return NextResponse.json({ uploadUrl: signed.url, objectKey }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Falha ao preparar o envio.' }, { status: 500 });
  }
}
