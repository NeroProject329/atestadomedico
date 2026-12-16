import { neon } from '@neondatabase/serverless';

const maxStage = 18;
const maxScreen = 15;
const attemptPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export async function POST(request: Request) {
  const host = request.headers.get('host');
  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  if (!host || (site && site !== 'same-origin') ||
      (origin !== 'https://' + host && origin !== 'http://' + host)) {
    return new Response(null, { status: 403 });
  }
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return new Response(null, { status: 415 });
  }

  const body = await request.json().catch(() => null) as { attemptId?: unknown; stages?: unknown } | null;
  if (!body || typeof body.attemptId !== 'string' || !attemptPattern.test(body.attemptId) ||
      !Array.isArray(body.stages) || body.stages.length < 1 || body.stages.length > 4 ||
      !body.stages.every(stage => Number.isInteger(stage) && stage >= 0 && stage <= maxStage) ||
      body.stages.filter(stage => stage <= maxScreen).length !== 1) {
    return new Response(null, { status: 400 });
  }

  const url = process.env.DATABASE_URL?.trim();
  if (!url) return new Response(null, { status: 503 });

  try {
    const sql = neon(url);
    const stages = Array.from(new Set<number>(body.stages));
    await sql`
      INSERT INTO funnel_stage_views (attempt_id, stage)
      SELECT ${body.attemptId}::uuid, stage
      FROM unnest(${stages}::smallint[]) AS stage
      ORDER BY stage
      ON CONFLICT (attempt_id, stage) DO UPDATE
        SET last_seen_at = GREATEST(funnel_stage_views.last_seen_at, EXCLUDED.last_seen_at)
    `;
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
