-- Temporary phone-to-JARVIS remote scanner pairing and one-frame mailbox.
-- The phone sends one compressed JPEG at a time; the desktop consumes and clears it.
CREATE TABLE IF NOT EXISTS prime_remote_camera_sessions (
  session_id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  pair_code_hash TEXT UNIQUE,
  phone_token_hash TEXT,
  status TEXT NOT NULL CHECK (status IN ('waiting','paired','closed','expired')),
  created_at_ms INTEGER NOT NULL,
  expires_at_ms INTEGER NOT NULL,
  last_seen_ms INTEGER,
  frame_seq INTEGER NOT NULL DEFAULT 0,
  frame_data_url TEXT,
  frame_captured_at_ms INTEGER
);
CREATE INDEX IF NOT EXISTS idx_prime_remote_camera_owner_status
  ON prime_remote_camera_sessions(owner_id, status, expires_at_ms DESC);
CREATE INDEX IF NOT EXISTS idx_prime_remote_camera_pair_code
  ON prime_remote_camera_sessions(pair_code_hash, expires_at_ms);
