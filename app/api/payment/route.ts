import { NextResponse } from 'next/server';
import { AVEN_BASE_URL, avenPhone, makeExternalRef, onlyDigits, type CreatePixInput, type PixPaymentData } from '../../lib/aven';
import { AVEN_API_KEY, AVEN_NOTIFICATION_URL, MISSING_KEY_MESSAGE, avenHeaders } from '../../lib/aven-server';
import { recordAtestadoRequest, updateAtestadoPix } from '../../lib/atestado-store';

// Cria uma cobrança PIX na Aven. A chave de API é lida apenas no servidor.
export async function POST(request: Request) {
  if (!AVEN_API_KEY) {
    return NextResponse.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  let body: Partial<CreatePixInput>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const amount = Number(body?.amount);
  const description = String(body?.description || '').trim();
  const payer = body?.payer;

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: 'Valor inválido.' }, { status: 400 });
  }
  // A doc da Aven exige description de 5 a 255 caracteres.
  if (description.length < 5 || description.length > 255) {
    return NextResponse.json({ error: 'Descrição inválida.' }, { status: 400 });
  }
  if (!payer?.name?.trim() || !payer?.email?.trim()) {
    return NextResponse.json({ error: 'Nome e e-mail do pagador são obrigatórios.' }, { status: 400 });
  }

  const taxId = onlyDigits(payer.taxId);
  if (taxId.length !== 11 && taxId.length !== 14) {
    return NextResponse.json({ error: 'CPF/CNPJ inválido.' }, { status: 400 });
  }
  const phone = avenPhone(payer.phone);
  if (phone.length < 9) {
    return NextResponse.json({ error: 'Telefone inválido.' }, { status: 400 });
  }

  // A Aven recebe valores inteiros na menor unidade da moeda (centavos).
  const amountCents = Math.round(amount * 100);
  const externalRef = makeExternalRef();
  const itemName = description.length > 120 ? description.slice(0, 120) : description;

  if (body.recordIssuanceRequest === true) {
    try {
      await recordAtestadoRequest(externalRef, taxId);
    } catch {
      return NextResponse.json({ error: 'Não foi possível registrar a solicitação de atestado.' }, { status: 503 });
    }
  }

  try {
    const response = await fetch(`${AVEN_BASE_URL}/payment`, {
      method: 'POST',
      headers: avenHeaders(),
      cache: 'no-store',
      body: JSON.stringify({
        amount: amountCents,
        currency: 'BRL',
        method: 'PIX',
        description,
        externalRef,
        notificationUrl: AVEN_NOTIFICATION_URL,
        payer: { name: payer.name.trim(), taxId, email: payer.email.trim(), phone },
        items: [{ quantity: 1, name: itemName, price: amountCents, type: 'DIGITAL' }],
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return NextResponse.json(
        { error: typeof data?.message === 'string' ? data.message : 'Não foi possível gerar o Pix.', code: data?.code },
        { status: response.status },
      );
    }

    const pixCode = data?.data?.copypaste;
    const id = typeof data?.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(data.id) ? data.id : null;
    const status = typeof data?.status === 'string' && data.status ? data.status : 'PENDING';
    if (id && body.recordIssuanceRequest === true) {
      try {
        await updateAtestadoPix(id, status, externalRef);
      } catch {
        // A cobrança já existe. Preserve o QR e deixe o webhook reconciliar pela referência.
        console.error('Falha ao vincular Pix à solicitação de atestado.');
      }
    }
    if (typeof pixCode !== 'string' || !pixCode) {
      return NextResponse.json({ error: 'A Aven não retornou o código Copia e Cola do Pix.' }, { status: 502 });
    }
    if (!id) {
      return NextResponse.json({ error: 'A Aven não retornou o identificador do pagamento.' }, { status: 502 });
    }

    const result: PixPaymentData = {
      id,
      pixCode,
      amount: data.amount ?? amountCents,
      externalRef: data.externalRef ?? externalRef,
      status,
    };
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Falha de comunicação com a Aven.' }, { status: 502 });
  }
}
