type Attempt = { id: string; lastSeenAt: number };

const storageKey = 'funnel-attempt';
const idleMs = 30 * 60 * 1000;
let attempt: Attempt | null = null;

function readAttempt(): Attempt | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null') as Attempt | null;
    return saved && typeof saved.id === 'string' && typeof saved.lastSeenAt === 'number' ? saved : null;
  } catch {
    return null;
  }
}

export function resetFunnelAttempt() {
  attempt = null;
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    // The next view can still start a new attempt in memory.
  }
}

export function recordFunnelStages(stages: number[]) {
  if (document.visibilityState !== 'visible' || !globalThis.crypto?.randomUUID) return;

  const now = Date.now();
  const previous = attempt ?? readAttempt();
  const id = previous && now - previous.lastSeenAt < idleMs ? previous.id : crypto.randomUUID();
  attempt = { id, lastSeenAt: now };
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(attempt));
  } catch {
    // The request only needs the in-memory attempt ID.
  }

  void fetch('/api/funnel-events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ attemptId: id, stages }),
    keepalive: true,
    credentials: 'omit',
  }).catch(() => undefined);
}
