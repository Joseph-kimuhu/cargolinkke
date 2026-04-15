const mongoose = require('mongoose');

const cargoSchema = new mongoose.Schema({
  cargoOwner: {
    name: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: String,
    company: String
  },
  pickupLocation: {
    city: { type: String, required: true },
    county: String,
    address: String,
    coordinates: { lat: Number, lng: Number }
  },
  deliveryLocation: {
    city: { type: String, required: true },
    county: String,
    address: String,
    coordinates: { lat: Number, lng: Number }
  },
  cargoDetails: {
    description: { type: String, required: true },
    type: { type: String, enum: ['general', 'perishable', 'hazardous', 'livestock', 'machinery'], required: true },
    weight: { type: Number, required: true },
    weightUnit: { type: String, default: 'tonnes' },
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      unit: { type: String, default: 'meters' }
    },
    specialRequirements: [String]
  },
  scheduledPickup: Date,
  scheduledDelivery: Date,
  truck: { type: mongoose.Schema.Types.ObjectId, ref: 'Truck' },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_transit', 'at_checkpoint', 'delivered', 'cancelled'],
    default: 'pending'
  },
  price: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'escrow_held', 'released', 'refunded'],
    default: 'unpaid'
  },
  paymentMethod: { type: String, enum: ['mpesa', 'bank', 'cash'], default: 'mpesa' },
  mpesaTransactionId: String,
  trackingEvents: [{
    status: String,
    location: String,
    timestamp: { type: Date, default: Date.now },
    notes: String
  }],
  currentLocation: {
    city: String,
    coordinates: { lat: Number, lng: Number },
    updatedAt: Date
  },
  delayReason: String,
  rating: Number,
  review: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

cargoSchema.index({ status: 1 });
cargoSchema.index({ 'pickupLocation.city': 1, 'deliveryLocation.city': 1 });

module.exports = mongoose.model('Cargo', cargoSchema);
