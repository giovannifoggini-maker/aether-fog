-- Video-only rolling segments and owner review acknowledgements.
-- Media is held in one transient mailbox slot and cleared immediately on owner poll.
ALTER TABLE prime_remote_camera_sessions ADD COLUMN frame_mime_type TEXT;
ALTER TABLE prime_remote_camera_sessions ADD COLUMN frame_client_id TEXT;
ALTER TABLE prime_remote_camera_sessions ADD COLUMN review_seq INTEGER NOT NULL DEFAULT 0;
ALTER TABLE prime_remote_camera_sessions ADD COLUMN review_client_id TEXT;
ALTER TABLE prime_remote_camera_sessions ADD COLUMN review_status TEXT;
ALTER TABLE prime_remote_camera_sessions ADD COLUMN review_summary TEXT;
ALTER TABLE prime_remote_camera_sessions ADD COLUMN reviewed_at_ms INTEGER;
