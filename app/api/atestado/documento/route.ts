import { NextResponse } from 'next/server';
import { onlyDigits } from '../../../lib/aven';
import { generateAtestadoPdf, type AtestadoPdfFields } from '../../../lib/atestado-pdf';
import { getLatestAtestadoPdf, getRequestPixStatus, recordIssuedAtestado } from '../../../lib/atestado-store';

// pdf-lib + Buffer pedem o runtime Node.
export const runtime = 'nodejs';

function textIn(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function parseDocument(raw: unknown): AtestadoPdfFields | null {
  if (!raw || typeof raw !== 'object') return null;
  const doc = raw as Record<string, unknown>;

  const name = textIn(doc.name, 120);
  if (!name) return null;

  const periodDays = Math.round(Number(doc.periodDays));
  if (!Number.isFinite(periodDays) || periodDays < 1 || periodDays > 15) return null;

  const symptoms = Array.isArray(doc.symptoms)
    ? doc.symptoms.filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, 20)
    : [];

  const onsetRaw = typeof doc.onsetDate === 'string' ? doc.onsetDate : null;

  return {
    name,
    cpf: textIn(doc.cpf, 20),
    city: textIn(doc.city, 100),
    state: textIn(doc.state, 2),
    issue: textIn(doc.issue, 160),
    symptoms,
    onsetDate: onsetRaw && /^\d{4}-\d{2}-\d{2}/.test(onsetRaw) ? onsetRaw : null,
    periodDays,
    includeCid: doc.includeCid === true,
    includeQr: doc.includeQr === true,
  };
}

// Registra a emissão do atestado: se `document` vier, o PDF é gerado no servidor
// a partir dos dados do formulário (data/hora = agora); senão aceita pdfBase64.
// Grava em atestado_documentos ligado ao CPF e marca a solicitação como ISSUED.
export async function POST(request: Request) {
  let body: { taxId?: unknown; externalRef?: unknown; pdfBase64?: unknown; document?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const taxId = onlyDigits(String(body?.taxId ?? ''));
  if (taxId.length !== 11 && taxId.length !== 14) {
    return NextResponse.json({ error: 'CPF/CNPJ inválido.' }, { status: 400 });
  }

  const externalRef =
    typeof body?.externalRef === 'string' && body.externalRef ? body.externalRef : null;

  // Trava: o PDF só é gerado/salvo com o pagamento da solicitação aprovado (PAID).
  try {
    const pixStatus = await getRequestPixStatus(externalRef, taxId);
    if (pixStatus === false) {
      return NextResponse.json({ error: 'Banco de dados não configurado.' }, { status: 503 });
    }
    if (pixStatus !== 'PAID') {
      return NextResponse.json(
        { error: 'Pagamento não confirmado. O atestado só é gerado após a aprovação do pagamento.' },
        { status: 403 },
      );
    }
  } catch {
    return NextResponse.json({ error: 'Falha ao verificar o pagamento.' }, { status: 500 });
  }

  let pdfBase64: string | null = null;

  const fields = parseDocument(body?.document);
  if (fields) {
    if (!fields.cpf) fields.cpf = taxId;
    const bytes = await generateAtestadoPdf(fields, externalRef);
    pdfBase64 = Buffer.from(bytes).toString('base64');
  } else if (body?.document != null) {
    return NextResponse.json({ error: 'Dados do atestado inválidos.' }, { status: 400 });
  } else if (body?.pdfBase64 != null) {
    if (typeof body.pdfBase64 !== 'string') {
      return NextResponse.json({ error: 'PDF inválido.' }, { status: 400 });
    }
    const cleaned = body.pdfBase64.replace(/\s/g, '');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
      return NextResponse.json({ error: 'PDF inválido.' }, { status: 400 });
    }
    const bytes = Buffer.from(cleaned, 'base64');
    if (bytes.length === 0 || bytes.length > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'PDF inválido ou maior que 5 MB.' }, { status: 400 });
    }
    pdfBase64 = cleaned;
  }

  try {
    const resolvedRef = await recordIssuedAtestado({ taxId, externalRef, pdfBase64 });
    if (resolvedRef === false) {
      return NextResponse.json({ error: 'Banco de dados não configurado.' }, { status: 503 });
    }
    return NextResponse.json({ recorded: true, externalRef: resolvedRef }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Falha ao salvar o atestado no banco.' }, { status: 500 });
  }
}

// Download do PDF mais recente do CPF informado.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const taxId = onlyDigits(url.searchParams.get('taxId') ?? '');
  const inline = url.searchParams.get('inline') === '1';
  if (taxId.length !== 11 && taxId.length !== 14) {
    return NextResponse.json({ error: 'CPF/CNPJ inválido.' }, { status: 400 });
  }

  try {
    const pdf = await getLatestAtestadoPdf(taxId);
    if (!pdf) {
      return NextResponse.json({ error: 'Documento não encontrado.' }, { status: 404 });
    }
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': inline ? 'inline; filename="atestado.pdf"' : 'attachment; filename="atestado.pdf"',
        'Content-Length': String(pdf.length),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Falha ao ler o documento.' }, { status: 500 });
  }
}
