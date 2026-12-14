-- Encrypted Google OAuth refresh token and per-thread JARVIS conversation memory.
CREATE TABLE IF NOT EXISTS google_oauth_tokens (
  owner_id TEXT PRIMARY KEY,
  refresh_token_enc TEXT NOT NULL,
  email TEXT NOT NULL,
  scopes TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS google_chat_threads (
  owner_id TEXT NOT NULL,
  space_name TEXT NOT NULL,
  thread_name TEXT NOT NULL,
  history_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL,
  PRIMARY KEY(owner_id, space_name, thread_name)
);
CREATE INDEX IF NOT EXISTS idx_google_chat_threads_updated ON google_chat_threads(owner_id, updated_at DESC);
