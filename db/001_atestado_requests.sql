CREATE TABLE IF NOT EXISTS atestado_requests (
  external_ref text PRIMARY KEY,
  cpf_key text NOT NULL,
  pix_payment_id text UNIQUE,
  pix_status text NOT NULL DEFAULT 'AWAITING_PIX',
  issuance_status text NOT NULL DEFAULT 'PENDING'
    CHECK (issuance_status IN ('PENDING', 'ISSUED', 'CANCELED')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS atestado_requests_cpf_key_idx
  ON atestado_requests (cpf_key);
