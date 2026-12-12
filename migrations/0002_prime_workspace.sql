-- JARVIS PRIME owner workspace. All rows are scoped to the signed owner subject.
CREATE TABLE IF NOT EXISTS prime_owner_workspace (
  owner_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('memory','knowledge','automation','task','vault')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  meta_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (owner_id, item_id)
);
CREATE INDEX IF NOT EXISTS idx_prime_owner_workspace_kind_updated
  ON prime_owner_workspace(owner_id, kind, updated_at DESC);
