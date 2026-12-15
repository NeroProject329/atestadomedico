import { createHash, createHmac } from 'node:crypto';
import { neon } from '@neondatabase/serverless';

function database() {
  const url = process.env.DATABASE_URL?.trim();
  return url ? neon(url) : null;
}

// O CPF nunca é gravado em claro: a chave de ligação é o HMAC-SHA256 do CPF
// (somente dígitos) com ATESTADO_CPF_HASH_SECRET, igual ao cpf_key já existente.
function cpfKeyFor(taxId: string) {
  const secret = process.env.ATESTADO_CPF_HASH_SECRET?.trim();
  if (!secret || secret.length < 32) throw new Error('Configure ATESTADO_CPF_HASH_SECRET.');
  return createHmac('sha256', secret).update(taxId.replace(/\D/g, '')).digest('hex');
}

export async function recordAtestadoRequest(externalRef: string, taxId: string) {
  const sql = database();
  if (!sql) return;

  const cpfKey = cpfKeyFor(taxId);
  await sql`
    INSERT INTO atestado_requests (external_ref, cpf_key)
    VALUES (${externalRef}, ${cpfKey})
  `;
}

// Registra a emissão do atestado em atestado_documentos, ligada ao CPF (cpf_key)
// e ao external_ref da solicitação. pdfBase64 é opcional: quando o gerador de PDF
// enviar os bytes, eles são gravados em pdf_data com o sha256 em pdf_sha256.
// Retorna false quando o banco não está configurado; senão, o external_ref resolvido.
type SqlClient = NonNullable<ReturnType<typeof database>>;

async function resolveExternalRef(sql: SqlClient, cpfKey: string, externalRef: string | null) {
  if (externalRef) {
    const [found] = await sql`
      SELECT external_ref FROM atestado_requests
      WHERE external_ref = ${externalRef} LIMIT 1
    `;
    if (found) return externalRef;
  }
  const [latest] = await sql`
    SELECT external_ref FROM atestado_requests
    WHERE cpf_key = ${cpfKey}
    ORDER BY created_at DESC LIMIT 1
  `;
  return (latest?.external_ref as string | undefined) ?? null;
}

export async function recordIssuedAtestado(input: {
  taxId: string;
  externalRef?: string | null;
  pdfBase64?: string | null;
}): Promise<string | null | false> {
  const sql = database();
  if (!sql) return false;

  const cpfKey = cpfKeyFor(input.taxId);

  const resolvedRef = await resolveExternalRef(sql, cpfKey, input.externalRef ?? null);

  const pdf = input.pdfBase64 ? Buffer.from(input.pdfBase64, 'base64') : null;
  const pdfHex = pdf ? `\\x${pdf.toString('hex')}` : null;
  const pdfSha256 = pdf ? createHash('sha256').update(pdf).digest('hex') : null;

  await sql`
    INSERT INTO atestado_documentos (external_ref, cpf_key, pdf_data, pdf_sha256)
    VALUES (${resolvedRef}, ${cpfKey}, ${pdfHex}, ${pdfSha256})
  `;

  if (resolvedRef) {
    await sql`
      UPDATE atestado_requests
      SET issuance_status = 'ISSUED'
      WHERE external_ref = ${resolvedRef}
    `;
  }

  return resolvedRef;
}

export async function hasAtestadoRequest(paymentId: string, externalRef?: string | null) {
  const sql = database();
  if (!sql) return false;

  const [request] = await sql`
    SELECT 1 FROM atestado_requests
    WHERE pix_payment_id = ${paymentId}
       OR (pix_payment_id IS NULL AND external_ref = ${externalRef ?? null})
    LIMIT 1
  `;
  return Boolean(request);
}

export async function updateAtestadoPix(paymentId: string, status: string, externalRef?: string | null) {
  const sql = database();
  if (!sql) return;

  await sql`
    UPDATE atestado_requests
    SET pix_payment_id = ${paymentId},
        pix_status = CASE
          WHEN pix_status IN ('REFUNDED', 'CHARGEBACK') AND ${status} IN ('PENDING', 'REFUSED', 'PAID')
            THEN pix_status
          WHEN pix_status = 'PAID' AND ${status} IN ('PENDING', 'REFUSED')
            THEN pix_status
          ELSE ${status}
        END
    WHERE pix_payment_id = ${paymentId}
       OR (pix_payment_id IS NULL AND external_ref = ${externalRef ?? null})
  `;
}

export async function getAtestadoPixStatus(paymentId: string): Promise<string | null> {
  const sql = database();
  if (!sql) return null;

  const [request] = await sql`
    SELECT pix_status FROM atestado_requests WHERE pix_payment_id = ${paymentId}
  `;
  return request?.pix_status ?? null;
}

// Lê o PDF mais recente gravado para o CPF (ligado pelo cpf_key).
export async function getLatestAtestadoPdf(taxId: string): Promise<Buffer | null> {
  const sql = database();
  if (!sql) return null;

  const cpfKey = cpfKeyFor(taxId);
  const [row] = await sql`
    SELECT pdf_data FROM atestado_documentos
    WHERE cpf_key = ${cpfKey} AND pdf_data IS NOT NULL
    ORDER BY issued_at DESC LIMIT 1
  `;
  const data = row?.pdf_data as unknown;
  if (!data) return null;
  if (Buffer.isBuffer(data)) return data;
  if (data instanceof Uint8Array) return Buffer.from(data);
  if (typeof data === 'string') {
    const hex = data.startsWith('\\x') ? data.slice(2) : data;
    return Buffer.from(hex, 'hex');
  }
  return null;
}

// Status do Pix da solicitação (por external_ref; na falta dele, o mais recente
// do mesmo CPF). false = banco não configurado; null = solicitação não encontrada.
export async function getRequestPixStatus(
  externalRef: string | null,
  taxId: string,
): Promise<string | null | false> {
  const sql = database();
  if (!sql) return false;

  if (externalRef) {
    const [byRef] = await sql`
      SELECT pix_status FROM atestado_requests
      WHERE external_ref = ${externalRef} LIMIT 1
    `;
    if (byRef) return byRef.pix_status as string;
  }

  const cpfKey = cpfKeyFor(taxId);
  const [latest] = await sql`
    SELECT pix_status FROM atestado_requests
    WHERE cpf_key = ${cpfKey}
    ORDER BY created_at DESC LIMIT 1
  `;
  return (latest?.pix_status as string | undefined) ?? null;
}

// Registra o comprovante enviado: o arquivo fica no R2; aqui ficam só os
// metadados, ligados ao CPF (cpf_key) e à solicitação quando ela existir.
export async function recordComprovante(input: {
  taxId: string;
  externalRef: string | null;
  objectKey: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string | null;
}): Promise<boolean> {
  const sql = database();
  if (!sql) return false;

  const cpfKey = cpfKeyFor(input.taxId);
  const resolvedRef = await resolveExternalRef(sql, cpfKey, input.externalRef);
  await sql`
    INSERT INTO comprovantes (external_ref, cpf_key, object_key, mime_type, size_bytes, sha256)
    VALUES (${resolvedRef}, ${cpfKey}, ${input.objectKey}, ${input.mimeType}, ${input.sizeBytes}, ${input.sha256})
  `;
  return true;
}
