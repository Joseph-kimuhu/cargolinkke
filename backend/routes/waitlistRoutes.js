const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const existing = await db.query('SELECT id FROM waitlist WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length) return res.status(200).json({ message: "You're already on the list!" });

    await db.query(
      "INSERT INTO waitlist (email, source) VALUES ($1, 'landing-page')",
      [email.toLowerCase()]
    );
    res.status(201).json({ message: 'Successfully joined the waitlist!' });
  } catch (err) {
    console.error('Waitlist error:', err.message);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM waitlist ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;
