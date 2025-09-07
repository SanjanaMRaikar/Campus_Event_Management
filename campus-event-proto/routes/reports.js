const express = require('express');
const db = require('../db/connection');

const router = express.Router();

router.get('/event-popularity', (req, res) => {
  const { college_id, event_type, limit = 100 } = req.query;
  let q = `
    SELECT e.id, e.title, e.event_type, e.event_date, e.college_id,
      (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registrations,
      (SELECT COUNT(*) FROM registrations r JOIN attendance a ON a.registration_id = r.id WHERE r.event_id = e.id AND a.present = 1) AS attended,
      (CASE WHEN (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) = 0 THEN 0
            ELSE ROUND(100.0 * (SELECT COUNT(*) FROM registrations r JOIN attendance a ON a.registration_id = r.id WHERE r.event_id = e.id AND a.present = 1)
                       / (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id), 2) END) AS attendance_pct,
      (SELECT ROUND(AVG(f.rating), 2) FROM registrations r JOIN feedback f ON f.registration_id = r.id WHERE r.event_id = e.id) AS avg_feedback
    FROM events e
    WHERE 1=1
  `;
  const params = [];
  if (college_id) { q += ' AND e.college_id = ?'; params.push(college_id); }
  if (event_type) { q += ' AND e.event_type = ?'; params.push(event_type); }
  q += ' ORDER BY registrations DESC, attended DESC LIMIT ?';
  params.push(parseInt(limit));
  const rows = db.prepare(q).all(...params);
  res.json(rows);
});

router.get('/student-participation', (req, res) => {
  const { college_id, limit = 100 } = req.query;
  let q = `
    SELECT s.id as student_id, s.name, s.email, s.college_id,
      COUNT(a.id) AS events_attended
    FROM students s
    LEFT JOIN registrations r ON r.student_id = s.id
    LEFT JOIN attendance a ON a.registration_id = r.id AND a.present = 1
    WHERE 1=1
  `;
  const params = [];
  if (college_id) { q += ' AND s.college_id = ?'; params.push(college_id); }
  q += ' GROUP BY s.id ORDER BY events_attended DESC LIMIT ?';
  params.push(parseInt(limit));
  const rows = db.prepare(q).all(...params);
  res.json(rows);
});

router.get('/top-students', (req, res) => {
  const { college_id, limit = 3 } = req.query;
  let q = `
    SELECT s.id as student_id, s.name, s.email, s.college_id,
      COUNT(a.id) AS events_attended
    FROM students s
    LEFT JOIN registrations r ON r.student_id = s.id
    LEFT JOIN attendance a ON a.registration_id = r.id AND a.present = 1
    WHERE 1=1
  `;
  const params = [];
  if (college_id) { q += ' AND s.college_id = ?'; params.push(college_id); }
  q += ' GROUP BY s.id ORDER BY events_attended DESC LIMIT ?';
  params.push(parseInt(limit));
  const rows = db.prepare(q).all(...params);
  res.json(rows);
});

module.exports = router;
