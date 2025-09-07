
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/connection');

const router = express.Router();


router.post('/', (req, res) => {
  const { college_id, title, description, event_type, event_date, capacity = 0 } = req.body;
  if (!college_id || !title || !event_date) return res.status(400).json({ error: 'college_id, title, event_date required' });


  const college = db.prepare('SELECT id FROM colleges WHERE id = ?').get(college_id);
  if (!college) return res.status(404).json({ error: 'College not found' });

  const id = uuidv4();
  try {
    db.prepare(`
      INSERT INTO events (id, college_id, title, description, event_type, event_date, capacity)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, college_id, title, description || null, event_type || null, event_date, capacity || 0);
    res.status(201).json({ id, college_id, title, description, event_type, event_date, capacity });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});


router.get('/', (req, res) => {
  const { college_id, event_type } = req.query;
  let q = 'SELECT id, college_id, title, description, event_type, event_date, capacity, is_cancelled FROM events WHERE 1=1';
  const params = [];
  if (college_id) { q += ' AND college_id = ?'; params.push(college_id); }
  if (event_type) { q += ' AND event_type = ?'; params.push(event_type); }
  q += ' ORDER BY event_date DESC';
  const rows = db.prepare(q).all(...params);
  res.json(rows);
});


router.post('/:id/cancel', (req, res) => {
  const { id } = req.params;
  const r = db.prepare('UPDATE events SET is_cancelled = 1 WHERE id = ?').run(id);
  if (r.changes === 0) return res.status(404).json({ error: 'Event not found' });
  res.json({ id, cancelled: true });
});

module.exports = router;
