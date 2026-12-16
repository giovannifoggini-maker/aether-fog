CREATE TABLE IF NOT EXISTS google_chat_jobs (
  job_id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  space_name TEXT NOT NULL,
  thread_name TEXT NOT NULL DEFAULT '',
  is_direct_message INTEGER NOT NULL DEFAULT 0,
  prompt TEXT NOT NULL,
  message_name TEXT,
  status TEXT NOT NULL DEFAULT 'queued',
  horde_request_id TEXT,
  answer_text TEXT,
  history_after_json TEXT,
  error_text TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_google_chat_jobs_message_name
  ON google_chat_jobs(message_name)
  WHERE message_name IS NOT NULL AND message_name <> '';

CREATE INDEX IF NOT EXISTS idx_google_chat_jobs_status_updated
  ON google_chat_jobs(status, updated_at DESC);
