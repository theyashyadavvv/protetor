const User = require("../models/User");
const Otp = require("../models/Otp");
const twilio = require("twilio");

// Initialize Twilio client lazily
const getTwilioClient = () => {
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
};

// Generate 6-digit OTP
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP to mobile number
const sendOtp = async (req, res) => {
  try {
    // Check if request body exists
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "Please provide a phone number"
      });
    }

    const { phoneNumber } = req.body;

    // Validate phone number
    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        message: "Please provide a phone number"
      });
    }

    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 10-digit phone number"
      });
    }

    // Generate OTP
    const otpCode = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60000); // 10 minutes

    // Remove any existing OTP for this mobile number
    await Otp.deleteMany({ mobile: phoneNumber });

    // Create new OTP record
    const otpRecord = new Otp({
      mobile: phoneNumber,
      code: otpCode,
      expiresAt
    });
    await otpRecord.save();

    // Send SMS via Twilio (or mock for testing)
    try {
      // For testing purposes, we'll use a mock OTP instead of sending real SMS
      // In production, uncomment the Twilio code below

      // Mock OTP for testing - always use 123456
      console.log(`Mock OTP for ${phoneNumber}: ${otpCode}`);

      /* Uncomment for production Twilio SMS:
      const client = getTwilioClient();
      await client.messages.create({
        body: `Your Protector App verification code is: ${otpCode}. Valid for 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: `+91${phoneNumber}` // Assuming Indian numbers
      });
      */

      res.status(200).json({
        success: true,
        message: "OTP sent successfully",
        data: {
          phoneNumber,
          expiresAt,
          // For testing only - remove in production
          mockOtp: otpCode
        }
      });
    } catch (twilioError) {
      console.error("Twilio error:", twilioError);
      res.status(500).json({
        success: false,
        message: "Failed to send OTP. Please try again.",
        error: process.env.NODE_ENV === 'development' ? twilioError.message : undefined
      });
    }

  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Verify OTP and create/update user
const verifyOtp = async (req, res) => {
  try {
    // Check if request body exists
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "Please provide phone number and OTP in the request body"
      });
    }

    const { phoneNumber, otp } = req.body;

    // Validate input
    if (!phoneNumber || !otp) {
      return res.status(400).json({
        success: false,
        message: "Phone number and OTP are required"
      });
    }

    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 10-digit phone number"
      });
    }

    if (!/^[0-9]{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 6-digit OTP"
      });
    }

    // Find OTP record
    const otpRecord = await Otp.findOne({ mobile: phoneNumber });
    if (!otpRecord) {
      return res.status(404).json({
        success: false,
        message: "No OTP found for this number. Please request a new OTP."
      });
    }

    // Check if OTP is expired
    if (new Date() > otpRecord.expiresAt) {
      // Remove expired OTP
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP."
      });
    }

    // Verify OTP
    if (otpRecord.code !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again."
      });
    }

    // OTP is correct - create or update user
    let user = await User.findOne({ phoneNumber });
    
    if (!user) {
      // Create new user
      user = new User({
        phoneNumber,
        isVerified: true
      });
    } else {
      // Update existing user verification status
      user.isVerified = true;
    }
    
    await user.save();

    // Remove OTP record after successful verification
    await Otp.deleteOne({ _id: otpRecord._id });

    res.status(200).json({
      success: true,
      message: "OTP verified successfully. User created/updated.",
      data: {
        userId: user._id,
        phoneNumber: user.phoneNumber,
        isVerified: user.isVerified,
        isNewUser: !user.profile?.firstName // Check if profile is empty to determine if new user
      }
    });

  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  sendOtp,
  verifyOtp
};
