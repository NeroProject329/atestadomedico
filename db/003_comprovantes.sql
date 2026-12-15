CREATE TABLE IF NOT EXISTS comprovantes (
  id bigserial PRIMARY KEY,
  external_ref text REFERENCES atestado_requests(external_ref) ON DELETE SET NULL,
  cpf_key text NOT NULL,
  object_key text NOT NULL UNIQUE,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL,
  sha256 text,
  status text NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS comprovantes_cpf_key_idx
  ON comprovantes (cpf_key);

CREATE INDEX IF NOT EXISTS comprovantes_external_ref_idx
  ON comprovantes (external_ref);
