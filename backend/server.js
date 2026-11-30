const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json());
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'diary_app',
  waitForConnections: true,
  connectionLimit: 10,
});

const fields = 'id, title, body, mood, liked, created_at';
const normalize = (row) => ({ ...row, liked: Boolean(row.liked) });
const validateTitle = (req, res, next) => {
  if (typeof req.body.title !== 'string' || req.body.title.trim().length < 3) {
    return res.status(400).json({ error: 'title must contain at least 3 characters' });
  }
  next();
};

app.get('/api/diaries', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const [rows] = await pool.execute(
      `SELECT ${fields} FROM diaries WHERE (? = '' OR title LIKE ? OR body LIKE ?) ORDER BY created_at DESC`,
      [search, `%${search}%`, `%${search}%`],
    );
    res.json(rows.map(normalize));
  } catch (error) { next(error); }
});

app.get('/api/diaries/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(`SELECT ${fields} FROM diaries WHERE id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Diary not found' });
    res.json(normalize(rows[0]));
  } catch (error) { next(error); }
});

app.post('/api/diaries', validateTitle, async (req, res, next) => {
  try {
    if (Object.hasOwn(req.body, 'liked') && typeof req.body.liked !== 'boolean') {
      return res.status(400).json({ error: 'liked must be a boolean' });
    }
    const { title, body = '', mood = 'calm', liked = false } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO diaries (title, body, mood, liked) VALUES (?, ?, ?, ?)',
      [title.trim(), body, mood, Boolean(liked)],
    );
    const [rows] = await pool.execute(`SELECT ${fields} FROM diaries WHERE id = ?`, [result.insertId]);
    res.status(201).json(normalize(rows[0]));
  } catch (error) { next(error); }
});

app.put('/api/diaries/:id', async (req, res, next) => {
  try {
    const allowed = ['title', 'body', 'mood', 'liked'];
    const keys = allowed.filter((key) => Object.hasOwn(req.body, key));
    if (keys.includes('title') && (typeof req.body.title !== 'string' || req.body.title.trim().length < 3)) {
      return res.status(400).json({ error: 'title must contain at least 3 characters' });
    }
    if (keys.includes('liked') && typeof req.body.liked !== 'boolean') {
      return res.status(400).json({ error: 'liked must be a boolean' });
    }
    if (!keys.length) return res.status(400).json({ error: 'Provide title, body, mood, or liked to update' });
    const values = keys.map((key) => key === 'title' ? req.body[key].trim() : req.body[key]);
    await pool.execute(
      `UPDATE diaries SET ${keys.map((key) => `${key} = ?`).join(', ')} WHERE id = ?`,
      [...values, req.params.id],
    );
    const [rows] = await pool.execute(`SELECT ${fields} FROM diaries WHERE id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Diary not found' });
    res.json(normalize(rows[0]));
  } catch (error) { next(error); }
});

app.delete('/api/diaries/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM diaries WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Diary not found' });
    res.status(204).end();
  } catch (error) { next(error); }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Database or server error' });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`Diary API listening on port ${port}`));
