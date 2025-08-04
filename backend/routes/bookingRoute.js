const express = require("express");
const router = express.Router();
const { 
  createBooking, 
  confirmBooking, 
  getBookings, 
  getBookingById,
  verifyPayment 
} = require("../controllers/bookingController");


router.post("/create-booking", createBooking);


router.post("/confirm-booking/:id", confirmBooking);


router.post("/booking/verify-payment", verifyPayment);

router.get("/bookings", getBookings);

router.get("/booking/:id", getBookingById);

module.exports = router;
