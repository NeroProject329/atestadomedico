// 🔑 ESPAÇO RESERVADO PARA A CHAVE DE API DA AVEN
// Opção 1 (recomendada): crie .env.local com AVEN_API_KEY=sua_chave_de_api_aqui (ver .env.example).
// Opção 2: cole a chave diretamente na constante MANUAL_KEY abaixo.
// Use a chave de PAGAMENTO — a chave de saque serve para transferências e não funciona aqui.
// Este arquivo só é importado por Route Handlers, portanto a chave nunca chega ao navegador.
const MANUAL_KEY = '';
export const AVEN_API_KEY = (process.env.AVEN_API_KEY || MANUAL_KEY).trim();

export const MISSING_KEY_MESSAGE =
  'Chave da API Aven não configurada. Preencha AVEN_API_KEY no arquivo .env.local e reinicie o servidor.';

export function avenHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${AVEN_API_KEY}`,
  };
}
