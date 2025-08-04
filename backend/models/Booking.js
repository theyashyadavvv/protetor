const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Basic booking details from frontend
  numberOfProtectors: {
    type: Number,
    required: true,
    min: 1
  },
  numberOfProtectees: {
    type: Number,
    required: true,
    min: 1
  },
  dressCode: {
    type: String,
    enum: ['business_casual', 'formal', 'operator', 'casual'],
    required: true
  },
  carCount: {
    type: Number,
    default: 0,
    min: 0
  },
  pickupLocation: {
    type: String,
    required: true
  },
  pickupDate: {
    type: Date,
    required: true
  },
  pickupTime: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in hours
    required: true,
    min: 1
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
 
  payment: {
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    method: {
      type: String,
      enum: ['card', 'upi', 'netbanking']
    },
    transactionId: String,
    paidAt: Date,
  },
  
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  
}, {
  timestamps: true
});


module.exports = mongoose.model('Booking', bookingSchema);
