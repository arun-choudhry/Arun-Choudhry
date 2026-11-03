ALTER TABLE app_users
  ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN verification_token_hash VARCHAR(64),
  ADD COLUMN verification_expires_at TIMESTAMPTZ;

CREATE UNIQUE INDEX idx_app_users_verification_token
  ON app_users(verification_token_hash)
  WHERE verification_token_hash IS NOT NULL;
