
const db = require('./connection');

function initDb() {
  
db.prepare(`CREATE TABLE IF NOT EXISTS colleges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  college_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(college_id, email),
  FOREIGN KEY(college_id) REFERENCES colleges(id) ON DELETE CASCADE
);`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  college_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT,
  event_date TEXT NOT NULL,
  capacity INTEGER DEFAULT 0,
  is_cancelled INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(college_id) REFERENCES colleges(id) ON DELETE CASCADE
);`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(event_id, student_id),
  FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
);`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL,
  present INTEGER DEFAULT 0,
  marked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(registration_id),
  FOREIGN KEY(registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);`).run();

db.prepare(`CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL,
  rating INTEGER CHECK(rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(registration_id),
  FOREIGN KEY(registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);`).run();


  
  db.prepare('CREATE INDEX IF NOT EXISTS idx_events_college ON events(college_id)').run();
  db.prepare('CREATE INDEX IF NOT EXISTS idx_students_college ON students(college_id)').run();
  db.prepare('CREATE INDEX IF NOT EXISTS idx_regs_event ON registrations(event_id)').run();
  db.prepare('CREATE INDEX IF NOT EXISTS idx_regs_student ON registrations(student_id)').run();
}

module.exports = initDb;
