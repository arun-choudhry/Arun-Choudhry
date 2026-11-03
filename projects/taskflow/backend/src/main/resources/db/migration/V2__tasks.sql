CREATE TABLE tasks (
  id BIGSERIAL PRIMARY KEY,
  owner_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  project_name VARCHAR(100) NOT NULL,
  priority VARCHAR(16) NOT NULL CHECK (priority IN ('High','Medium','Low')),
  status VARCHAR(24) NOT NULL CHECK (status IN ('To do','In progress','Done')),
  due_label VARCHAR(60) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_tasks_owner_status ON tasks(owner_id,status);
CREATE INDEX idx_tasks_owner_created ON tasks(owner_id,created_at DESC);
