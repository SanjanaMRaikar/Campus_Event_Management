
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/connection');

const router = express.Router();


router.post('/', (req, res) => {
  const { event_id, student_id } = req.body;
  if (!event_id || !student_id) return res.status(400).json({ error: 'event_id and student_id required' });

  const event = db.prepare('SELECT id, is_cancelled, capacity FROM events WHERE id = ?').get(event_id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  if (event.is_cancelled) return res.status(400).json({ error: 'Event is cancelled' });

  const student = db.prepare('SELECT id FROM students WHERE id = ?').get(student_id);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  if (event.capacity && event.capacity > 0) {
    const regCount = db.prepare('SELECT COUNT(*) as c FROM registrations WHERE event_id = ?').get(event_id).c;
    if (regCount >= event.capacity) return res.status(400).json({ error: 'Event capacity full' });
  }

  const id = uuidv4();
  try {
    db.prepare('INSERT INTO registrations (id, event_id, student_id) VALUES (?, ?, ?)').run(id, event_id, student_id);
    res.status(201).json({ id, event_id, student_id });
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Student already registered for this event' });
    }
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

module.exports = router;
