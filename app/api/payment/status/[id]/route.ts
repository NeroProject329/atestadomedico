import { NextResponse } from 'next/server';
import { getPaymentStatus } from '../../../../lib/payment-store';
import { getAtestadoPixStatus } from '../../../../lib/atestado-store';

// Le apenas o nosso store. Nunca consulta GET /v1/payment/:id — a Aven proibe polling.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ error: 'Identificador de pagamento invalido.' }, { status: 400 });
  }

  const pending = { status: 'PENDING', paidAt: null, e2e: null, externalRef: null };
  try {
    const atestadoStatus = await getAtestadoPixStatus(id);
    if (atestadoStatus) return NextResponse.json({ ...pending, status: atestadoStatus });
  } catch {
    return NextResponse.json({ error: 'Status da solicitação temporariamente indisponível.' }, { status: 503 });
  }
  const stored = await getPaymentStatus(id).catch(() => null);
  return NextResponse.json(stored ?? pending);
}
