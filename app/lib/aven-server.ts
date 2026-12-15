// 🔑 ESPAÇO RESERVADO PARA A CHAVE DE API DA AVEN
// Opção 1 (recomendada): crie .env.local com AVEN_API_KEY=sua_chave_de_api_aqui (ver .env.example).
// Opção 2: cole a chave diretamente na constante MANUAL_KEY abaixo.
// Use a chave de PAGAMENTO — a chave de saque serve para transferências e não funciona aqui.
// Este arquivo só é importado por Route Handlers, portanto a chave nunca chega ao navegador.
const MANUAL_KEY = '';
export const AVEN_API_KEY = (process.env.AVEN_API_KEY || MANUAL_KEY).trim();

export const MISSING_KEY_MESSAGE =
  'Chave da API Aven não configurada. Preencha AVEN_API_KEY no arquivo .env.local e reinicie o servidor.';

// Segredo opcional: usado apenas se o webhook for cadastrado no painel da Aven
// com assinatura X-Signature. Webhooks enviados ao notificationUrl NÃO assinam.
const MANUAL_WEBHOOK_SECRET = '';
export const AVEN_WEBHOOK_SECRET = (process.env.AVEN_WEBHOOK_SECRET || MANUAL_WEBHOOK_SECRET).trim();

// URL que a Aven chama quando o status muda. Ajustável por env para outro domínio.
export const AVEN_NOTIFICATION_URL = (
  process.env.AVEN_NOTIFICATION_URL || 'https://atestadomedicohoje.vercel.app/api/webhooks/aven'
).trim();

export function avenHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${AVEN_API_KEY}`,
  };
}
import { AVEN_BASE_URL } from './aven';


export function fetchAvenPayment(id: string) {
  return fetch(`${AVEN_BASE_URL}/payment/${encodeURIComponent(id)}`, {
    headers: avenHeaders(),
    cache: 'no-store',
  });
}
