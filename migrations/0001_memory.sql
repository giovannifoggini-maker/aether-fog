CREATE TABLE IF NOT EXISTS aether_memory (
  user_id TEXT PRIMARY KEY,
  chat_history TEXT NOT NULL DEFAULT '[]',
  dev_history TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS aether_rate_limit (
  user_id TEXT PRIMARY KEY,
  last_request_ms INTEGER NOT NULL
);
