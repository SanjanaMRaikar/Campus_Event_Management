const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/connection');

const router = express.Router();

router.post('/', (req, res) => {
  const { registration_id, present } = req.body;
  if (!registration_id || typeof present === 'undefined') return res.status(400).json({ error: 'registration_id and present required' });
  const reg = db.prepare('SELECT id FROM registrations WHERE id = ?').get(registration_id);
  if (!reg) return res.status(404).json({ error: 'Registration not found' });
  const existing = db.prepare('SELECT id FROM attendance WHERE registration_id = ?').get(registration_id);
  if (existing) {
    db.prepare('UPDATE attendance SET present = ?, marked_at = CURRENT_TIMESTAMP WHERE registration_id = ?').run(present ? 1 : 0, registration_id);
    return res.json({ registration_id, present: !!present, updated: true });
  } else {
    const id = uuidv4();
    db.prepare('INSERT INTO attendance (id, registration_id, present) VALUES (?, ?, ?)').run(id, registration_id, present ? 1 : 0);
    return res.status(201).json({ id, registration_id, present: !!present });
  }
});

module.exports = router;
