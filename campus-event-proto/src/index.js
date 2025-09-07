
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');


const initDb = require('./db/init');

const PORT = process.env.PORT || 3000;

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

initDb();


app.get('/', (req, res) => res.json({ message: 'Campus Event Management API (backend prototype)' }));

app.use('/colleges', require('./routes/colleges'));
app.use('/students', require('./routes/students'));
app.use('/events', require('./routes/events'));
app.use('/register', require('./routes/registrations'));
app.use('/attendance', require('./routes/attendance'));
app.use('/feedback', require('./routes/feedback'));
app.use('/reports', require('./routes/reports'));


app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
