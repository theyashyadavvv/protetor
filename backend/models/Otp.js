const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
    mobile: { type: String, required: true },
    code: { type: String, required: true },
    expiresAt: { type: Date, default: () => Date.now() + 10*60000 } // 10 mins
  });


module.exports = mongoose.model("Otp", otpSchema);
