import { NextResponse } from 'next/server';
import { AVEN_BASE_URL } from '../../../lib/aven';
import { AVEN_API_KEY, MISSING_KEY_MESSAGE, avenHeaders } from '../../../lib/aven-server';

// Consulta manual de status. Em produção, a Aven recomenda consumir o webhook
// (payment.paid / payment.refused) em vez de consultar repetidamente este endpoint.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!AVEN_API_KEY) {
    return NextResponse.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  const { id } = await params;
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ error: 'Identificador de pagamento inválido.' }, { status: 400 });
  }

  try {
    const response = await fetch(`${AVEN_BASE_URL}/payment/${encodeURIComponent(id)}`, {
      headers: avenHeaders(),
      cache: 'no-store',
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return NextResponse.json(
        { error: typeof data?.message === 'string' ? data.message : 'Não foi possível consultar o pagamento.' },
        { status: response.status },
      );
    }

    return NextResponse.json({
      id: data.id,
      status: data.status,
      paidAt: data.paidAt ?? null,
      e2e: data?.data?.e2e ?? null,
    });
  } catch {
    return NextResponse.json({ error: 'Falha de comunicação com a Aven.' }, { status: 502 });
  }
}
