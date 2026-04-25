const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const { availabilityStatus, city, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (availabilityStatus) { params.push(availabilityStatus); conditions.push(`d.availability_status = $${params.length}`); }
    if (city) { params.push(`%${city}%`); conditions.push(`d.current_city ILIKE $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    params.push(Number(limit), offset);

    const { rows: drivers } = await db.query(
      `SELECT d.*, t.truck_number, t.truck_type FROM drivers d
       LEFT JOIN trucks t ON t.id = d.truck_id
       ${where} ORDER BY d.rating DESC, d.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countParams = params.slice(0, params.length - 2);
    const { rows: [{ count }] } = await db.query(
      `SELECT COUNT(*) FROM drivers d ${where}`, countParams
    );

    res.json({ drivers, totalPages: Math.ceil(count / limit), currentPage: Number(page), total: Number(count) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT d.*, t.truck_number, t.truck_type FROM drivers d
       LEFT JOIN trucks t ON t.id = d.truck_id WHERE d.id = $1`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Driver not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, phone, email, licenseNumber, licenseExpiry, truckId, currentLocation, routes } = req.body;
    const { rows } = await db.query(
      `INSERT INTO drivers (name, phone, email, license_number, license_expiry, truck_id, current_city, current_lat, current_lng)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [name, phone, email || null, licenseNumber, licenseExpiry || null, truckId || null,
       currentLocation?.city || null, currentLocation?.coordinates?.lat || null, currentLocation?.coordinates?.lng || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/availability', async (req, res) => {
  try {
    const { availabilityStatus } = req.body;
    const { rows } = await db.query(
      'UPDATE drivers SET availability_status = $1 WHERE id = $2 RETURNING *',
      [availabilityStatus, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Driver not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/location', async (req, res) => {
  try {
    const { city, coordinates } = req.body;
    const { rows } = await db.query(
      'UPDATE drivers SET current_city = $1, current_lat = $2, current_lng = $3 WHERE id = $4 RETURNING *',
      [city, coordinates?.lat || null, coordinates?.lng || null, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Driver not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
