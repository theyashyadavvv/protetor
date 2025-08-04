// Basic Express setup
const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Routes
const protectorRoute = require("./routes/protectorRoute");
const otpRoute = require("./routes/otpRoute");
const bookingRoute = require("./routes/bookingRoute");

// Connect to MongoDB
connectDB();

// Use middleware
app.use(express.json());
app.use(cors());

// Add request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url} from ${req.ip}`);
  next();
});

// Use routes
app.use("/api/v1", protectorRoute);
app.use("/api/v1", otpRoute);
app.use("/api/v1", bookingRoute);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Server accessible at:`);
  console.log(`- Local: http://localhost:${PORT}`);
  console.log(`- Network: http://172.17.224.232:${PORT}`);
  console.log(`- All interfaces: http://0.0.0.0:${PORT}`);
});
