BEGIN;

CREATE TABLE IF NOT EXISTS agora_sessions (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES agora_users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS agora_sessions_expires_at_idx ON agora_sessions(expires_at);

CREATE TABLE IF NOT EXISTS agora_login_attempts (
    client_key text PRIMARY KEY,
    window_started_at timestamptz NOT NULL,
    attempts integer NOT NULL CHECK (attempts >= 0)
);

COMMIT;
