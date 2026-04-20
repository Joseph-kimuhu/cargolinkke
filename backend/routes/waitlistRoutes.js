const express = require('express');
const router = express.Router();
const Waitlist = require('../models/Waitlist');

router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const existing = await Waitlist.findOne({ email });
    if (existing) {
      return res.status(200).json({ message: 'You\'re already on the list!' });
    }

    const waitlistEntry = new Waitlist({ email, source: 'landing-page' });
    await waitlistEntry.save();

    res.status(201).json({ message: 'Successfully joined the waitlist!' });
  } catch (err) {
    console.error('Waitlist error:', err.message);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

router.get('/', async (req, res) => {
  try {
    const waitlist = await Waitlist.find().sort({ createdAt: -1 });
    res.json(waitlist);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;