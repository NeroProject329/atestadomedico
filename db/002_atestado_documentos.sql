CREATE TABLE IF NOT EXISTS atestado_documentos (
  id bigserial PRIMARY KEY,
  external_ref text REFERENCES atestado_requests(external_ref) ON DELETE SET NULL,
  cpf_key text NOT NULL,
  pdf_data bytea,
  pdf_sha256 text,
  issued_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS atestado_documentos_cpf_key_idx
  ON atestado_documentos (cpf_key);

CREATE INDEX IF NOT EXISTS atestado_documentos_external_ref_idx
  ON atestado_documentos (external_ref);
