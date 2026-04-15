const express = require('express');
const router = express.Router();
const Truck = require('../models/Truck');

router.get('/', async (req, res) => {
  try {
    const { 
      available, 
      truckType, 
      city, 
      from, 
      to, 
      minCapacity, 
      maxCapacity,
      page = 1,
      limit = 20
    } = req.query;

    const query = {};
    
    if (available !== undefined) query.available = available === 'true';
    if (truckType) query.truckType = truckType;
    if (minCapacity || maxCapacity) {
      query.capacity = {};
      if (minCapacity) query.capacity.$gte = Number(minCapacity);
      if (maxCapacity) query.capacity.$lte = Number(maxCapacity);
    }
    if (city) {
      query['currentLocation.city'] = new RegExp(city, 'i');
    }
    if (from && to) {
      query['routes'] = {
        $elemMatch: {
          from: new RegExp(from, 'i'),
          to: new RegExp(to, 'i')
        }
      };
    }

    const trucks = await Truck.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ rating: -1, createdAt: -1 });

    const total = await Truck.countDocuments(query);

    res.json({
      trucks,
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
    const truck = await Truck.findById(req.params.id);
    if (!truck) {
      return res.status(404).json({ error: 'Truck not found' });
    }
    res.json(truck);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const truck = new Truck(req.body);
    await truck.save();
    res.status(201).json(truck);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const truck = await Truck.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!truck) {
      return res.status(404).json({ error: 'Truck not found' });
    }
    res.json(truck);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/location', async (req, res) => {
  try {
    const { city, coordinates } = req.body;
    const truck = await Truck.findByIdAndUpdate(
      req.params.id,
      { 
        currentLocation: { city, coordinates },
        updatedAt: Date.now()
      },
      { new: true }
    );
    if (!truck) {
      return res.status(404).json({ error: 'Truck not found' });
    }
    res.json(truck);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/availability', async (req, res) => {
  try {
    const { available } = req.body;
    const truck = await Truck.findByIdAndUpdate(
      req.params.id,
      { available, updatedAt: Date.now() },
      { new: true }
    );
    if (!truck) {
      return res.status(404).json({ error: 'Truck not found' });
    }
    res.json(truck);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const truck = await Truck.findByIdAndDelete(req.params.id);
    if (!truck) {
      return res.status(404).json({ error: 'Truck not found' });
    }
    res.json({ message: 'Truck deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/nearby/search', async (req, res) => {
  try {
    const { lat, lng, radius = 50 } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    const trucks = await Truck.find({
      available: true,
      'currentLocation.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [Number(lng), Number(lat)]
          },
          $maxDistance: Number(radius) * 1000
        }
      }
    }).limit(20);

    res.json(trucks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
