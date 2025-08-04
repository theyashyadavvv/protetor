const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    profile: {
      firstName: String,
      lastName: String,
      email: String,
      dateOfBirth: Date,
      gender: {
        type: String,
        enum: ['male', 'female', 'other']
      },
      address: {
        street: String,
        city: String,
        state: String,
        pincode: String,
        country: { type: String, default: 'India' }
      }
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }, {
    timestamps: true
  });
  
  // Index for faster queries
  userSchema.index({ phoneNumber: 1 });
  userSchema.index({ isVerified: 1 });
  
  module.exports = mongoose.model("User", userSchema);
