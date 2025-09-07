const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/connection');

const router = express.Router();

router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const id = uuidv4();
  try {
    db.prepare('INSERT INTO colleges (id, name) VALUES (?, ?)').run(id, name);
    res.status(201).json({ id, name });
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'College already exists' });
    }
    res.status(500).json({ error: 'DB error' });
  }
});

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT id, name FROM colleges ORDER BY name').all();
  res.json(rows);
});

module.exports = router;
