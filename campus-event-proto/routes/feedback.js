const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/connection');

const router = express.Router();

router.post('/', (req, res) => {
  const { registration_id, rating, comment } = req.body;
  if (!registration_id || typeof rating === 'undefined') return res.status(400).json({ error: 'registration_id and rating required' });
  if (rating < 1 || rating > 5) return res.status(400).json({ error: 'rating must be between 1 and 5' });
  const reg = db.prepare('SELECT id FROM registrations WHERE id = ?').get(registration_id);
  if (!reg) return res.status(404).json({ error: 'Registration not found' });
  const existing = db.prepare('SELECT id FROM feedback WHERE registration_id = ?').get(registration_id);
  if (existing) {
    db.prepare('UPDATE feedback SET rating = ?, comment = ?, created_at = CURRENT_TIMESTAMP WHERE registration_id = ?').run(rating, comment || null, registration_id);
    return res.json({ registration_id, rating, comment, updated: true });
  } else {
    const id = uuidv4();
    db.prepare('INSERT INTO feedback (id, registration_id, rating, comment) VALUES (?, ?, ?, ?)').run(id, registration_id, rating, comment || null);
    return res.status(201).json({ id, registration_id, rating, comment });
  }
});

module.exports = router;
