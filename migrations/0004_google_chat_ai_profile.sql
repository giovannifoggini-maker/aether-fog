-- Stores the active AETHER cloud AI slot for the Google Chat bot.
-- The provider API key is encrypted with GOOGLE_TOKEN_ENCRYPTION_KEY before insertion.
CREATE TABLE IF NOT EXISTS google_chat_ai_profile (
  owner_id TEXT PRIMARY KEY,
  profile_enc TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
