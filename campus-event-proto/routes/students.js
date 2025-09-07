
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/connection');

const router = express.Router();


router.post('/', (req, res) => {
  const { college_id, name, email } = req.body;
  if (!college_id || !name || !email) return res.status(400).json({ error: 'college_id, name, email required' });
  
  const college = db.prepare('SELECT id FROM colleges WHERE id = ?').get(college_id);
  if (!college) return res.status(404).json({ error: 'College not found' });

  const id = uuidv4();
  try {
    db.prepare('INSERT INTO students (id, college_id, name, email) VALUES (?, ?, ?, ?)').run(id, college_id, name, email);
    res.status(201).json({ id, college_id, name, email });
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Student with this email already exists in the college' });
    }
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});


router.get('/', (req, res) => {
  const { college_id } = req.query;
  const rows = college_id
    ? db.prepare('SELECT id, college_id, name, email, created_at FROM students WHERE college_id = ? ORDER BY name').all(college_id)
    : db.prepare('SELECT id, college_id, name, email, created_at FROM students ORDER BY name').all();
  res.json(rows);
});

module.exports = router;
