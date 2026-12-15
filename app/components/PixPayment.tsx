'use client';
import { QRCodeSVG } from 'qrcode.react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AvenPayer, PixPaymentData } from '../lib/aven';

// O QR é gerado a partir do "copia e cola" devolvido pela Aven — não é mais decorativo.
export function PixQr({ value }: { value: string }) {
  return (
    <div className="qrBox" aria-label="QR Code PIX">
      <p className="qrHint">Escaneie o QR Code com o app do seu banco</p>
      <QRCodeSVG value={value} size={132} level="M" marginSize={1} bgColor="#ffffff" fgColor="#111827" title="QR Code PIX" />
    </div>
  );
}

export function usePixPayment(onPaid?: () => void) {
  const [payment, setPayment] = useState<PixPaymentData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [checking, setChecking] = useState(false);
  const inFlight = useRef<Promise<PixPaymentData | null> | null>(null);
  const onPaidRef = useRef(onPaid);
  const confirmedRef = useRef(false);

  useEffect(() => { onPaidRef.current = onPaid; }, [onPaid]);

  const create = useCallback((amount: number, description: string, payer: AvenPayer, recordIssuanceRequest = false) => {
    if (inFlight.current) return inFlight.current;
    setLoading(true);
    setError('');
    setNotice('');
    setPayment(null);
    confirmedRef.current = false;

    const task = (async () => {
      try {
        const response = await fetch('/api/payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount, description, payer, recordIssuanceRequest }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data?.error || 'Não foi possível gerar o Pix.');
        }
        setPayment(data as PixPaymentData);
        return data as PixPaymentData;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao gerar o Pix.');
        return null;
      } finally {
        setLoading(false);
        inFlight.current = null;
      }
    })();

    inFlight.current = task;
    return task;
  }, []);

  // Confirmação automática vinda do webhook: lê só o nosso store, nunca a Aven.
  useEffect(() => {
    const id = payment?.id;
    if (!id || payment?.status === 'PAID') return;
    let active = true;
    const check = async () => {
      try {
        const response = await fetch(`/api/payment/status/${encodeURIComponent(id)}`, { cache: 'no-store' });
        if (!response.ok) return;
        const data = await response.json().catch(() => ({}));
        if (data?.status !== 'PAID' || !active || confirmedRef.current) return;
        confirmedRef.current = true;
        setNotice('');
        setPayment(previous => (previous ? { ...previous, status: 'PAID' } : previous));
        onPaidRef.current?.();
      } catch {
        // falha de rede não é confirmação; o intervalo tenta de novo.
      }
    };
    void check();
    const interval = window.setInterval(check, 4000);
    return () => { active = false; window.clearInterval(interval); };
  }, [payment?.id, payment?.status]);

  const verify = useCallback(async (onPaidNow: () => void) => {
    if (!payment) return;
    setChecking(true);
    setNotice('');
    setError('');
    try {
      const response = await fetch(`/api/payment/${encodeURIComponent(payment.id)}`, { cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Não foi possível verificar o pagamento.');
      }
      if (data.status === 'PAID') {
        if (!confirmedRef.current) {
          confirmedRef.current = true;
          setPayment(previous => (previous ? { ...previous, status: 'PAID' } : previous));
          onPaidNow();
        }
      } else if (data.status === 'REFUSED') {
        setError('Pagamento recusado. Gere um novo Pix e tente novamente.');
      } else {
        setNotice('Pagamento ainda não confirmado. Tente novamente em alguns instantes.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao verificar o pagamento.');
    } finally {
      setChecking(false);
    }
  }, [payment]);

  return { payment, loading, error, notice, checking, create, verify };
}

export function CopyPixLine({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <div className="copyline">
      <code>{code}</code>
      <button className="outline" onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}>{copied ? 'Copiado!' : 'Copiar'}</button>
    </div>
  );
}

// Bloco completo usado nas ofertas adicionais: cria a cobrança ao entrar na etapa.
export function PixPaymentBox({
  amount,
  description,
  payer,
  onPaid,
}: {
  amount: number;
  description: string;
  payer: AvenPayer;
  onPaid: () => void;
}) {
  const pix = usePixPayment(onPaid);
  const started = useRef(false);
  const { name, taxId, email, phone } = payer;

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    pix.create(amount, description, { name, taxId, email, phone });
  }, [amount, description, name, taxId, email, phone, pix.create]);

  return (
    <>
      {pix.loading && <p className="pixStatus">Gerando seu Pix...</p>}
      {pix.error && <p className="pixError">{pix.error}</p>}
      {pix.payment && <>
        <PixQr value={pix.payment.pixCode} />
        <CopyPixLine code={pix.payment.pixCode} />
        {pix.notice && <p className="pixStatus">{pix.notice}</p>}
        <button className="primary full green" disabled={pix.checking} onClick={() => pix.verify(onPaid)}>
          {pix.checking ? 'Verificando pagamento...' : 'Verificar pagamento'}
        </button>
      </>}
      {!pix.payment && !pix.loading && <button className="primary full" onClick={() => pix.create(amount, description, { name, taxId, email, phone })}>Tentar novamente</button>}
    </>
  );
}
