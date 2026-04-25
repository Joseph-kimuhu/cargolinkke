const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const { available, truckType, city, from, to, minCapacity, maxCapacity, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (available !== undefined) { params.push(available === 'true'); conditions.push(`available = $${params.length}`); }
    if (truckType) { params.push(truckType); conditions.push(`truck_type = $${params.length}`); }
    if (city) { params.push(`%${city}%`); conditions.push(`current_city ILIKE $${params.length}`); }
    if (minCapacity) { params.push(Number(minCapacity)); conditions.push(`capacity >= $${params.length}`); }
    if (maxCapacity) { params.push(Number(maxCapacity)); conditions.push(`capacity <= $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;

    let routeJoin = '';
    let routeCondition = '';
    if (from && to) {
      routeJoin = 'JOIN truck_routes tr ON tr.truck_id = trucks.id';
      params.push(`%${from}%`, `%${to}%`);
      routeCondition = `AND tr.from_location ILIKE $${params.length - 1} AND tr.to_location ILIKE $${params.length}`;
    }

    params.push(Number(limit), offset);
    const { rows: trucks } = await db.query(
      `SELECT trucks.* FROM trucks ${routeJoin} ${where} ${routeCondition}
       ORDER BY rating DESC, created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countParams = params.slice(0, params.length - 2);
    const { rows: [{ count }] } = await db.query(
      `SELECT COUNT(*) FROM trucks ${routeJoin} ${where} ${routeCondition}`,
      countParams
    );

    res.json({ trucks, totalPages: Math.ceil(count / limit), currentPage: Number(page), total: Number(count) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/nearby/search', async (req, res) => {
  try {
    const { lat, lng, radius = 50 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'Latitude and longitude required' });

    const radiusDeg = Number(radius) / 111;
    const { rows } = await db.query(
      `SELECT * FROM trucks WHERE available = true
       AND current_lat BETWEEN $1 AND $2
       AND current_lng BETWEEN $3 AND $4
       LIMIT 20`,
      [Number(lat) - radiusDeg, Number(lat) + radiusDeg, Number(lng) - radiusDeg, Number(lng) + radiusDeg]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT t.*, json_agg(json_build_object('from', tr.from_location, 'to', tr.to_location, 'price', tr.price)) FILTER (WHERE tr.id IS NOT NULL) AS routes
       FROM trucks t LEFT JOIN truck_routes tr ON tr.truck_id = t.id
       WHERE t.id = $1 GROUP BY t.id`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Truck not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { driverName, phoneNumber, email, truckNumber, truckType, capacity, capacityUnit = 'tonnes', currentLocation, routes, imageUrl, facilities } = req.body;
    const { rows } = await db.query(
      `INSERT INTO trucks (driver_id, truck_number, truck_type, capacity, capacity_unit, current_city, current_lat, current_lng, image_url, facilities)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [null, truckNumber, truckType, capacity, capacityUnit, currentLocation?.city || null, currentLocation?.coordinates?.lat || null, currentLocation?.coordinates?.lng || null, imageUrl || null, facilities || null]
    );
    const truck = rows[0];

    if (routes?.length) {
      for (const r of routes) {
        await db.query(
          'INSERT INTO truck_routes (truck_id, from_location, to_location, price) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
          [truck.id, r.from, r.to, r.price || null]
        );
      }
    }

    res.status(201).json(truck);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { truckType, capacity, capacityUnit, imageUrl, facilities, verified } = req.body;
    const { rows } = await db.query(
      `UPDATE trucks SET truck_type = COALESCE($1, truck_type), capacity = COALESCE($2, capacity),
       capacity_unit = COALESCE($3, capacity_unit), image_url = COALESCE($4, image_url),
       facilities = COALESCE($5, facilities), verified = COALESCE($6, verified)
       WHERE id = $7 RETURNING *`,
      [truckType, capacity, capacityUnit, imageUrl, facilities, verified, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Truck not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/location', async (req, res) => {
  try {
    const { city, coordinates } = req.body;
    const { rows } = await db.query(
      'UPDATE trucks SET current_city = $1, current_lat = $2, current_lng = $3 WHERE id = $4 RETURNING *',
      [city, coordinates?.lat || null, coordinates?.lng || null, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Truck not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/availability', async (req, res) => {
  try {
    const { available } = req.body;
    const { rows } = await db.query(
      'UPDATE trucks SET available = $1 WHERE id = $2 RETURNING *',
      [available, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Truck not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { rows } = await db.query('DELETE FROM trucks WHERE id = $1 RETURNING id', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Truck not found' });
    res.json({ message: 'Truck deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
