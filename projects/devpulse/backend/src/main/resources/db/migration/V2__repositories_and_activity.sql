CREATE TABLE tracked_repositories (
  id BIGSERIAL PRIMARY KEY,
  owner_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  repo_url VARCHAR(300) NOT NULL,
  language VARCHAR(48) NOT NULL,
  description VARCHAR(300) NOT NULL,
  default_branch VARCHAR(80) NOT NULL,
  starred BOOLEAN NOT NULL DEFAULT FALSE,
  stars INTEGER NOT NULL DEFAULT 0,
  open_issues INTEGER NOT NULL DEFAULT 0,
  pull_requests INTEGER NOT NULL DEFAULT 0,
  tracked_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT uq_tracked_repo_owner_url UNIQUE(owner_id,repo_url)
);
CREATE TABLE repo_activity (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  repository_id BIGINT NOT NULL REFERENCES tracked_repositories(id) ON DELETE CASCADE,
  kind VARCHAR(24) NOT NULL,
  title VARCHAR(220) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_repo_owner ON tracked_repositories(owner_id,tracked_at DESC);
CREATE INDEX idx_repo_activity_user ON repo_activity(user_id,created_at DESC);
