const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const params = [];
    const conditions = [];

    if (status) { params.push(status); conditions.push(`c.status = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    params.push(Number(limit), offset);

    const { rows: cargo } = await db.query(
      `SELECT c.*, t.truck_number, t.truck_type,
        (SELECT json_agg(e ORDER BY e.created_at) FROM cargo_tracking_events e WHERE e.cargo_id = c.id) AS tracking_events
       FROM cargo c LEFT JOIN trucks t ON t.id = c.truck_id
       ${where} ORDER BY c.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countParams = params.slice(0, params.length - 2);
    const { rows: [{ count }] } = await db.query(`SELECT COUNT(*) FROM cargo c ${where}`, countParams);

    res.json({ cargo, totalPages: Math.ceil(count / limit), currentPage: Number(page), total: Number(count) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/track/:trackingId', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT c.*, t.truck_number, t.truck_type,
        (SELECT json_agg(e ORDER BY e.created_at) FROM cargo_tracking_events e WHERE e.cargo_id = c.id) AS tracking_events
       FROM cargo c LEFT JOIN trucks t ON t.id = c.truck_id WHERE c.id = $1`,
      [req.params.trackingId]
    );
    if (!rows.length) return res.status(404).json({ error: 'Cargo not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my-cargo/:phoneNumber', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT c.*, t.truck_number, t.truck_type FROM cargo c
       LEFT JOIN trucks t ON t.id = c.truck_id
       WHERE c.owner_phone = $1 ORDER BY c.created_at DESC`,
      [req.params.phoneNumber]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { cargoOwner, pickupLocation, deliveryLocation, cargoDetails, scheduledPickup, scheduledDelivery, price, paymentMethod = 'mpesa' } = req.body;
    const { rows } = await db.query(
      `INSERT INTO cargo (owner_name, owner_phone, owner_email, owner_company,
        pickup_city, pickup_county, pickup_address, pickup_lat, pickup_lng,
        delivery_city, delivery_county, delivery_address, delivery_lat, delivery_lng,
        description, cargo_type, weight, weight_unit,
        scheduled_pickup, scheduled_delivery, price, payment_method)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
       RETURNING *`,
      [
        cargoOwner.name, cargoOwner.phoneNumber, cargoOwner.email || null, cargoOwner.company || null,
        pickupLocation.city, pickupLocation.county || null, pickupLocation.address || null,
        pickupLocation.coordinates?.lat || null, pickupLocation.coordinates?.lng || null,
        deliveryLocation.city, deliveryLocation.county || null, deliveryLocation.address || null,
        deliveryLocation.coordinates?.lat || null, deliveryLocation.coordinates?.lng || null,
        cargoDetails.description, cargoDetails.type, cargoDetails.weight, cargoDetails.weightUnit || 'tonnes',
        scheduledPickup || null, scheduledDelivery || null, price, paymentMethod
      ]
    );
    const cargo = rows[0];

    await db.query(
      'INSERT INTO cargo_tracking_events (cargo_id, status, location, notes) VALUES ($1, $2, $3, $4)',
      [cargo.id, 'pending', pickupLocation.city, 'Cargo posted, awaiting driver assignment']
    );

    res.status(201).json(cargo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/book', async (req, res) => {
  try {
    const { truckId } = req.body;
    const { rows: existing } = await db.query('SELECT * FROM cargo WHERE id = $1', [req.params.id]);
    if (!existing.length) return res.status(404).json({ error: 'Cargo not found' });
    if (existing[0].status !== 'pending') return res.status(400).json({ error: 'Cargo already booked' });

    const { rows } = await db.query(
      "UPDATE cargo SET truck_id = $1, status = 'confirmed' WHERE id = $2 RETURNING *",
      [truckId, req.params.id]
    );

    await db.query(
      'INSERT INTO cargo_tracking_events (cargo_id, status, location, notes) VALUES ($1, $2, $3, $4)',
      [req.params.id, 'confirmed', existing[0].pickup_city, 'Driver assigned, booking confirmed']
    );

    res.json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/payment', async (req, res) => {
  try {
    const { status, mpesaTransactionId } = req.body;
    const { rows } = await db.query(
      'UPDATE cargo SET payment_status = $1, mpesa_transaction_id = COALESCE($2, mpesa_transaction_id) WHERE id = $3 RETURNING *',
      [status, mpesaTransactionId || null, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Cargo not found' });

    await db.query(
      'INSERT INTO cargo_tracking_events (cargo_id, status, location, notes) VALUES ($1, $2, $3, $4)',
      [req.params.id, status === 'escrow_held' ? 'payment_received' : status, rows[0].pickup_city, `Payment status: ${status}`]
    );

    res.json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status, location, notes } = req.body;
    const updates = ['status = $1'];
    const params = [status];

    if (location) {
      params.push(location);
      updates.push(`current_city = $${params.length}`, `current_location_updated_at = NOW()`);
    }
    if (status === 'delivered') updates.push('scheduled_delivery = NOW()');

    params.push(req.params.id);
    const { rows } = await db.query(
      `UPDATE cargo SET ${updates.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params
    );
    if (!rows.length) return res.status(404).json({ error: 'Cargo not found' });

    await db.query(
      'INSERT INTO cargo_tracking_events (cargo_id, status, location, notes) VALUES ($1, $2, $3, $4)',
      [req.params.id, status, location || rows[0].current_city, notes || null]
    );

    res.json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/location', async (req, res) => {
  try {
    const { city, coordinates } = req.body;
    const { rows } = await db.query(
      `UPDATE cargo SET current_city = $1, current_lat = $2, current_lng = $3,
       current_location_updated_at = NOW(), status = 'in_transit' WHERE id = $4 RETURNING *`,
      [city, coordinates?.lat || null, coordinates?.lng || null, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Cargo not found' });

    await db.query(
      'INSERT INTO cargo_tracking_events (cargo_id, status, location, notes) VALUES ($1, $2, $3, $4)',
      [req.params.id, 'location_update', city, 'GPS location updated']
    );

    res.json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/review', async (req, res) => {
  try {
    const { rating, review } = req.body;
    const { rows: existing } = await db.query('SELECT * FROM cargo WHERE id = $1', [req.params.id]);
    if (!existing.length) return res.status(404).json({ error: 'Cargo not found' });
    if (existing[0].status !== 'delivered') return res.status(400).json({ error: 'Can only review delivered cargo' });

    const { rows } = await db.query(
      'UPDATE cargo SET rating = $1, review = $2 WHERE id = $3 RETURNING *',
      [rating, review, req.params.id]
    );

    if (existing[0].truck_id) {
      await db.query(
        `UPDATE trucks SET
           rating = (rating * review_count + $1) / (review_count + 1),
           review_count = review_count + 1
         WHERE id = $2`,
        [rating, existing[0].truck_id]
      );
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { rows } = await db.query('DELETE FROM cargo WHERE id = $1 RETURNING id', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Cargo not found' });
    res.json({ message: 'Cargo deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
