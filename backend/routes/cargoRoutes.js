const express = require('express');
const router = express.Router();
const Cargo = require('../models/Cargo');

router.get('/', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const cargo = await Cargo.find(query)
      .populate('truck')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Cargo.countDocuments(query);

    res.json({
      cargo,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      total
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/track/:trackingId', async (req, res) => {
  try {
    const cargo = await Cargo.findById(req.params.trackingId)
      .populate('truck');
    
    if (!cargo) {
      return res.status(404).json({ error: 'Cargo not found' });
    }
    res.json(cargo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my-cargo/:phoneNumber', async (req, res) => {
  try {
    const cargo = await Cargo.find({ 
      'cargoOwner.phoneNumber': req.params.phoneNumber 
    })
      .populate('truck')
      .sort({ createdAt: -1 });
    
    res.json(cargo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const cargo = new Cargo(req.body);
    
    cargo.trackingEvents.push({
      status: 'pending',
      location: cargo.pickupLocation.city,
      notes: 'Cargo posted, awaiting driver assignment'
    });
    
    await cargo.save();
    res.status(201).json(cargo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/book', async (req, res) => {
  try {
    const { truckId } = req.body;
    const cargo = await Cargo.findById(req.params.id);
    
    if (!cargo) {
      return res.status(404).json({ error: 'Cargo not found' });
    }
    if (cargo.status !== 'pending') {
      return res.status(400).json({ error: 'Cargo already booked' });
    }

    cargo.truck = truckId;
    cargo.status = 'confirmed';
    cargo.trackingEvents.push({
      status: 'confirmed',
      location: cargo.pickupLocation.city,
      notes: 'Driver assigned, booking confirmed'
    });

    await cargo.save();
    res.json(cargo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/payment', async (req, res) => {
  try {
    const { status, mpesaTransactionId } = req.body;
    const cargo = await Cargo.findById(req.params.id);
    
    if (!cargo) {
      return res.status(404).json({ error: 'Cargo not found' });
    }

    cargo.paymentStatus = status;
    if (mpesaTransactionId) {
      cargo.mpesaTransactionId = mpesaTransactionId;
    }
    
    cargo.trackingEvents.push({
      status: status === 'escrow_held' ? 'payment_received' : status,
      location: cargo.pickupLocation.city,
      notes: `Payment status: ${status}`
    });

    await cargo.save();
    res.json(cargo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status, location, notes } = req.body;
    const cargo = await Cargo.findById(req.params.id);
    
    if (!cargo) {
      return res.status(404).json({ error: 'Cargo not found' });
    }

    cargo.status = status;
    if (location) {
      cargo.currentLocation = { 
        city: location, 
        updatedAt: Date.now() 
      };
    }
    
    cargo.trackingEvents.push({
      status,
      location: location || cargo.currentLocation?.city,
      notes
    });

    if (status === 'delivered') {
      cargo.scheduledDelivery = new Date();
    }

    await cargo.save();
    res.json(cargo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/location', async (req, res) => {
  try {
    const { city, coordinates } = req.body;
    const cargo = await Cargo.findByIdAndUpdate(
      req.params.id,
      {
        currentLocation: { city, coordinates, updatedAt: Date.now() },
        status: 'in_transit'
      },
      { new: true }
    );

    if (!cargo) {
      return res.status(404).json({ error: 'Cargo not found' });
    }

    cargo.trackingEvents.push({
      status: 'location_update',
      location: city,
      coordinates,
      notes: 'GPS location updated'
    });

    await cargo.save();
    res.json(cargo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/review', async (req, res) => {
  try {
    const { rating, review } = req.body;
    const cargo = await Cargo.findById(req.params.id);
    
    if (!cargo) {
      return res.status(404).json({ error: 'Cargo not found' });
    }
    if (cargo.status !== 'delivered') {
      return res.status(400).json({ error: 'Can only review delivered cargo' });
    }

    cargo.rating = rating;
    cargo.review = review;
    await cargo.save();

    if (cargo.truck) {
      const Truck = require('../models/Truck');
      const truck = await Truck.findById(cargo.truck);
      if (truck) {
        const newReviewCount = truck.reviewCount + 1;
        const newRating = ((truck.rating * truck.reviewCount) + rating) / newReviewCount;
        await Truck.findByIdAndUpdate(cargo.truck, {
          rating: Math.round(newRating * 10) / 10,
          reviewCount: newReviewCount
        });
      }
    }

    res.json(cargo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const cargo = await Cargo.findByIdAndDelete(req.params.id);
    if (!cargo) {
      return res.status(404).json({ error: 'Cargo not found' });
    }
    res.json({ message: 'Cargo deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
