// Contratos compartilhados entre o navegador e as rotas da API da Aven.
// Nenhuma chave secreta deve ser declarada neste arquivo.

export const AVEN_BASE_URL = 'https://api.avenpayments.com/v1';

export type AvenPayer = {
  name: string;
  taxId: string; // CPF/CNPJ, com ou sem máscara
  email: string;
  phone: string; // com ou sem máscara
};

export type CreatePixInput = {
  amount: number; // valor em reais; a Aven recebe centavos
  description: string;
  payer: AvenPayer;
  recordIssuanceRequest?: boolean;
};

export type PixPaymentData = {
  id: string;
  pixCode: string; // data.copypaste devolvido pela Aven
  amount: number; // centavos
  externalRef: string;
  status: string;
};

export function onlyDigits(value: string) {
  return value.replace(/\D/g, '');
}

// A Aven espera o telefone no formato E.164, ex.: +5511999990000.
export function avenPhone(value: string) {
  const digits = onlyDigits(value);
  if (!digits) return '';
  return digits.startsWith('55') ? `+${digits}` : `+55${digits}`;
}

export function makeExternalRef(prefix = 'AT') {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}
