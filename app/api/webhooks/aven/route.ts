import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { AVEN_API_KEY, AVEN_WEBHOOK_SECRET, fetchAvenPayment } from '../../../lib/aven-server';
import { hasAtestadoRequest, updateAtestadoPix } from '../../../lib/atestado-store';
import { getPaymentStatus, setPaymentStatus } from '../../../lib/payment-store';

// HMAC usa node:crypto — precisa do runtime Node.
export const runtime = 'nodejs';

function signatureIsValid(rawBody: string, signature: string | null) {
  // A doc da Aven: webhooks enviados ao notificationUrl NAO trazem X-Signature.
  // A assinatura so existe quando o webhook e cadastrado no painel com WEBHOOK_SECRET.
  if (!AVEN_WEBHOOK_SECRET || !signature) return true;
  const expected = createHmac('sha256', AVEN_WEBHOOK_SECRET).update(rawBody).digest('base64');
  const received = Buffer.from(signature, 'utf8');
  const calculated = Buffer.from(expected, 'utf8');
  return calculated.length === received.length && timingSafeEqual(calculated, received);
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value ? value : null;
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const event = request.headers.get('x-webhook-event') ?? '';
  const signature = request.headers.get('x-signature');

  if (!signatureIsValid(rawBody, signature)) {
    return NextResponse.json({ error: 'Assinatura invalida.' }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Corpo invalido.' }, { status: 400 });
  }
  if (!parsed || typeof parsed !== 'object') {
    return NextResponse.json({ received: true });
  }

  let payment = parsed as Record<string, unknown>;
  const id = text(payment.id);
  if (!id || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) return NextResponse.json({ received: true });

  try {
    const tracked = await hasAtestadoRequest(id, text(payment.externalRef));
    if (tracked) {
      // O notificationUrl recebe notificações sem assinatura. Confirme na AVEN antes de gravar no Neon.
      if (!signature || !AVEN_WEBHOOK_SECRET) {
        if (!AVEN_API_KEY) throw new Error('Chave da AVEN não configurada.');
        const response = await fetchAvenPayment(id);
        if (!response.ok) throw new Error('Falha ao verificar o pagamento na AVEN.');
        payment = await response.json();
        if (payment.id !== id || !text(payment.status)) throw new Error('Resposta de pagamento inválida.');
      }
      const confirmedStatus = text(payment.status);
      if (confirmedStatus) {
        await updateAtestadoPix(id, confirmedStatus, text(payment.externalRef));
      }
    }
  } catch {
    return NextResponse.json({ error: 'Falha ao sincronizar o Pix da solicitação.' }, { status: 500 });
  }

  const status = text(payment.status) ?? '';
  const current = await getPaymentStatus(id).catch(() => null);
  // payment.created pode chegar depois de payment.paid: nunca rebaixe um PAID.
  if (current?.status === 'PAID' && status !== 'PAID') {
    return NextResponse.json({ received: true, ignored: true });
  }

  const data = payment.data && typeof payment.data === 'object'
    ? payment.data as Record<string, unknown>
    : {};

  try {
    await setPaymentStatus(id, {
      status,
      paidAt: text(payment.paidAt),
      e2e: text(data.e2e),
      externalRef: text(payment.externalRef),
    });
  } catch {
    // 500 mantem a Aven reenviando. Nunca responder 404/405/410: isso cancela as tentativas.
    return NextResponse.json({ error: 'Falha ao registrar o status.' }, { status: 500 });
  }

  return NextResponse.json({ received: true, event, status });
}
