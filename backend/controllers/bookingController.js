const Booking = require("../models/Booking");
const User = require("../models/User");
const Razorpay = require("razorpay");
const crypto = require("crypto");

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
// Create new booking
const createBooking = async (req, res) => {
  try {
   
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "Please provide booking details"
      });
    }

    const {
      userId,
      numberOfProtectors,
      numberOfProtectees,
      dressCode,
      carCount,
      pickupLocation,
      pickupDate,
      pickupTime,
      duration,
      totalPrice
    } = req.body;

   
    if (!userId || !numberOfProtectors || !numberOfProtectees || !dressCode || 
        !pickupLocation || !pickupDate || !pickupTime || !duration || !totalPrice) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details: userId, numberOfProtectors, numberOfProtectees, dressCode, pickupLocation, pickupDate, pickupTime, duration, totalPrice"
      });
    }


    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (!user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Please verify your phone number first"
      });
    }

 
    const validDressCodes = ['business_casual', 'formal', 'operator', 'casual'];
    if (!validDressCodes.includes(dressCode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid dress code. Must be one of: " + validDressCodes.join(', ')
      });
    }

    
    const pickupDateTime = new Date(pickupDate);
    if (pickupDateTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Pickup date must be in the future"
      });
    }

    if (numberOfProtectors < 1 || numberOfProtectees < 1 || duration < 1 || totalPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid values: numberOfProtectors, numberOfProtectees, and duration must be at least 1, totalPrice must be non-negative"
      });
    }

    // Create booking
    const booking = new Booking({
      user: userId,
      numberOfProtectors,
      numberOfProtectees,
      dressCode,
      carCount: carCount || 0,
      pickupLocation,
      pickupDate: pickupDateTime,
      pickupTime,
      duration,
      totalPrice,
      status: 'pending'
    });

    await booking.save();

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: {
        bookingId: booking._id,
        status: booking.status,
        totalPrice: booking.totalPrice,
        pickupDate: booking.pickupDate,
        pickupTime: booking.pickupTime,
        duration: booking.duration
      }
    });

  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Confirm booking and create Razorpay order
const confirmBooking = async (req, res) => {
  try {
    const { id: bookingId } = req.params;

    // Find booking
    const booking = await Booking.findById(bookingId).populate('user');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Check if booking is in pending status
    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot confirm booking. Current status: ${booking.status}`
      });
    }

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: booking.totalPrice * 100, // Amount in paise
      currency: 'INR',
      receipt: `booking_${booking._id}`,
      notes: {
        bookingId: booking._id.toString(),
        userId: booking.user._id.toString()
      }
    });

    // Update booking with Razorpay order details
    booking.payment.transactionId = razorpayOrder.id;
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking confirmed. Proceed with payment.",
      data: {
        bookingId: booking._id,
        razorpayOrder: {
          id: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency
        },
        userDetails: {
          phoneNumber: booking.user.phoneNumber,
          email: booking.user.profile?.email
        }
      }
    });

  } catch (error) {
    console.error("Confirm booking error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Verify Razorpay payment
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId
    } = req.body;

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification details"
      });
    }

    // Find booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed"
      });
    }

    // Update booking payment status
    booking.payment.status = 'completed';
    booking.payment.transactionId = razorpay_payment_id;
    booking.payment.paidAt = new Date();
    booking.status = 'confirmed';
    
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Payment verified successfully. Booking confirmed!",
      data: {
        bookingId: booking._id,
        paymentStatus: booking.payment.status,
        bookingStatus: booking.status,
        transactionId: razorpay_payment_id
      }
    });

  } catch (error) {
    console.error("Verify payment error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user's bookings
const getBookings = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Please provide userId"
      });
    }

    const bookings = await Booking.find({ user: userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings
    });

  } catch (error) {
    console.error("Get bookings error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get specific booking by ID
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id).populate('user');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking retrieved successfully",
      data: booking
    });

  } catch (error) {
    console.error("Get booking error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  createBooking,
  confirmBooking,
  verifyPayment,
  getBookings,
  getBookingById
};
