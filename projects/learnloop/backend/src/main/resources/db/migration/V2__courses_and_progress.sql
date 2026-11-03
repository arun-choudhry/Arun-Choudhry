CREATE TABLE courses (
  course_id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(140) NOT NULL,
  category VARCHAR(48) NOT NULL,
  lesson_count INTEGER NOT NULL CHECK (lesson_count > 0),
  duration VARCHAR(32) NOT NULL,
  teacher VARCHAR(120) NOT NULL,
  description VARCHAR(500) NOT NULL
);
CREATE TABLE lesson_progress (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  course_id VARCHAR(64) NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
  lesson_number INTEGER NOT NULL CHECK (lesson_number > 0),
  completed_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT uq_progress_user_course_lesson UNIQUE(user_id,course_id,lesson_number)
);
CREATE INDEX idx_progress_user ON lesson_progress(user_id,completed_at DESC);
