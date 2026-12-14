// Estado de pagamento compartilhado entre o webhook (servidor) e o navegador.
// Em produção com multiplas instancias, configure Upstash Redis:
//   KV_REST_API_URL=https://<nome>.upstash.io
//   KV_REST_API_TOKEN=<token>
// Sem essas variaveis, usa um Map em memoria (dev / instancia unica).

export type StoredPaymentStatus = {
  status: string;
  paidAt: string | null;
  e2e: string | null;
  externalRef: string | null;
};

const KEY_PREFIX = 'aven:payment:';

// globalThis mantem o Map vivo entre recarregamentos do dev server.
const globalForStore = globalThis as typeof globalThis & {
  __avenPaymentStore?: Map<string, StoredPaymentStatus>;
};
const memory = globalForStore.__avenPaymentStore ?? new Map<string, StoredPaymentStatus>();
globalForStore.__avenPaymentStore = memory;

function kvConfig() {
  const url = process.env.KV_REST_API_URL?.replace(/\/$/, '');
  const token = process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

function parseResult(raw: unknown): StoredPaymentStatus | null {
  if (raw == null) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as StoredPaymentStatus;
    } catch {
      return null;
    }
  }
  return raw as StoredPaymentStatus;
}

export async function getPaymentStatus(id: string): Promise<StoredPaymentStatus | null> {
  const kv = kvConfig();
  if (!kv) return memory.get(id) ?? null;
  try {
    const response = await fetch(`${kv.url}/get/${encodeURIComponent(KEY_PREFIX + id)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const payload = await response.json().catch(() => null);
    return parseResult((payload as { result?: unknown } | null)?.result);
  } catch {
    return null;
  }
}

export async function setPaymentStatus(id: string, value: StoredPaymentStatus): Promise<void> {
  const kv = kvConfig();
  if (!kv) {
    memory.set(id, value);
    return;
  }
  const response = await fetch(`${kv.url}/set/${encodeURIComponent(KEY_PREFIX + id)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${kv.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(value),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Falha ao gravar status no KV (${response.status}).`);
}
