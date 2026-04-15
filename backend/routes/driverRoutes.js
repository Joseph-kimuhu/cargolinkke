const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');

router.get('/', async (req, res) => {
  try {
    const { availabilityStatus, city, page = 1, limit = 20 } = req.query;
    const query = {};
    if (availabilityStatus) query.availabilityStatus = availabilityStatus;
    if (city) query['currentLocation.city'] = new RegExp(city, 'i');

    const drivers = await Driver.find(query)
      .populate('truck')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ rating: -1, createdAt: -1 });

    const total = await Driver.countDocuments(query);
    res.json({
      drivers,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      total
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).populate('truck');
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json(driver);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const driver = new Driver(req.body);
    await driver.save();
    res.status(201).json(driver);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/availability', async (req, res) => {
  try {
    const { availabilityStatus } = req.body;
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { availabilityStatus, updatedAt: Date.now() },
      { new: true }
    );
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json(driver);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/location', async (req, res) => {
  try {
    const { city, coordinates } = req.body;
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { currentLocation: { city, coordinates }, updatedAt: Date.now() },
      { new: true }
    );
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json(driver);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;