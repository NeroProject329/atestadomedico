import { NextResponse } from 'next/server';
import { onlyDigits } from '../../../lib/aven';
import { recordComprovante } from '../../../lib/atestado-store';
import {
  deleteReceiptObject,
  hashReceiptObject,
  headReceiptObject,
  r2Configured,
} from '../../../lib/r2';

export const runtime = 'nodejs';

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const MAX_BYTES = 10 * 1024 * 1024;

// Confere o objeto no R2 (HEAD), calcula o SHA-256 e grava os metadados no
// Neon com status PENDING. Objeto inválido é apagado do bucket.
export async function POST(request: Request) {
  let body: { taxId?: unknown; externalRef?: unknown; objectKey?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const taxId = onlyDigits(String(body?.taxId ?? ''));
  if (taxId.length !== 11 && taxId.length !== 14) {
    return NextResponse.json({ error: 'CPF/CNPJ inválido.' }, { status: 400 });
  }

  const objectKey = typeof body?.objectKey === 'string' ? body.objectKey : '';
  if (!/^comprovantes\/[A-Za-z0-9_-]+\/[A-Za-z0-9._-]+$/.test(objectKey) || objectKey.includes('..')) {
    return NextResponse.json({ error: 'Chave de objeto inválida.' }, { status: 400 });
  }

  if (!r2Configured()) {
    return NextResponse.json({ error: 'Armazenamento de comprovantes não configurado.' }, { status: 503 });
  }

  const externalRef =
    typeof body?.externalRef === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(body.externalRef)
      ? body.externalRef
      : null;

  try {
    const head = await headReceiptObject(objectKey);
    if (!head) {
      return NextResponse.json({ error: 'Comprovante não encontrado.' }, { status: 404 });
    }
    if (head.size <= 0 || head.size > MAX_BYTES || !ALLOWED.has(head.contentType)) {
      await deleteReceiptObject(objectKey);
      return NextResponse.json({ error: 'Arquivo inválido ou maior que 10 MB.' }, { status: 400 });
    }

    const sha256 = await hashReceiptObject(objectKey);
    const saved = await recordComprovante({
      taxId,
      externalRef,
      objectKey,
      mimeType: head.contentType,
      sizeBytes: head.size,
      sha256,
    });
    if (!saved) {
      return NextResponse.json({ error: 'Banco de dados não configurado.' }, { status: 503 });
    }
    return NextResponse.json({ recorded: true, status: 'PENDING' }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Falha ao registrar o comprovante.' }, { status: 500 });
  }
}
