CREATE TABLE doctors (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  specialty VARCHAR(60) NOT NULL,
  rating NUMERIC(3,2) NOT NULL CHECK (rating BETWEEN 0 AND 5),
  experience_years INTEGER NOT NULL CHECK (experience_years >= 0),
  next_opening VARCHAR(80) NOT NULL,
  accepting_patients BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE appointments (
  id BIGSERIAL PRIMARY KEY,
  patient_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  doctor_id BIGINT NOT NULL REFERENCES doctors(id),
  appointment_date DATE NOT NULL,
  time_slot VARCHAR(24) NOT NULL,
  mode VARCHAR(24) NOT NULL,
  status VARCHAR(24) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE UNIQUE INDEX uq_active_doctor_slot ON appointments(doctor_id,appointment_date,time_slot) WHERE status <> 'CANCELLED';
CREATE INDEX idx_appointments_patient_date ON appointments(patient_id,appointment_date DESC);
