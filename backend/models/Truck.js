const mongoose = require('mongoose');

const truckSchema = new mongoose.Schema({
  driverName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  email: String,
  truckNumber: { type: String, required: true, unique: true },
  truckType: {
    type: String,
    enum: ['semi-trailer', 'flatbed', 'tanker', 'box', 'pickup'],
    required: true
  },
  capacity: { type: Number, required: true },
  capacityUnit: { type: String, default: 'tonnes' },
  currentLocation: {
    city: String,
    county: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  available: { type: Boolean, default: true },
  routes: [{
    from: String,
    to: String,
    price: Number
  }],
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  verified: { type: Boolean, default: false },
  imageUrl: String,
  facilities: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

truckSchema.index({ 'currentLocation.coordinates': '2dsphere' });
truckSchema.index({ truckType: 1, available: 1 });

module.exports = mongoose.model('Truck', truckSchema);
