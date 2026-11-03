CREATE TABLE course_lessons (
  id BIGSERIAL PRIMARY KEY,
  course_id VARCHAR(64) NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
  lesson_number INTEGER NOT NULL CHECK (lesson_number > 0),
  title VARCHAR(160) NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  CONSTRAINT uq_course_lesson_number UNIQUE(course_id,lesson_number)
);
