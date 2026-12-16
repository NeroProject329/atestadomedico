CREATE TABLE IF NOT EXISTS funnel_stage_views (
  attempt_id uuid NOT NULL,
  stage smallint NOT NULL CHECK (stage BETWEEN 0 AND 18),
  last_seen_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (attempt_id, stage)
);

CREATE INDEX IF NOT EXISTS funnel_stage_views_last_seen_idx
  ON funnel_stage_views (last_seen_at);
