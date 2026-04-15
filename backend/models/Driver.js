const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  photo: String,
  experience: { type: String, default: '1 year' },
  licenseNumber: { type: String, required: true },
  licenseExpiry: Date,
  truck: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck' },
  currentLocation: {
    city: String,
    coordinates: {
      type: { type: String, default: 'Point' },
      coordinates: [Number]
    }
  },
  routes: [{
    from: String,
    to: String
  }],
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  availabilityStatus: { type: String, enum: ['available', 'busy', 'offline'], default: 'offline' },
  isVerified: { type: Boolean, default: false },
  totalTrips: { type: Number, default: 0 },
  reviews: [{
    cargoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Cargo' },
    rating: Number,
    review: String,
    cargoOwnerName: String,
    createdAt: { type: Date, default: Date.now }
  }],
  phoneVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

driverSchema.index({ 'currentLocation.coordinates': '2dsphere' });
driverSchema.index({ availabilityStatus: 1 });

module.exports = mongoose.model('Driver', driverSchema);