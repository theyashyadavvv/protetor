# Protector App - API Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Environment Variables Required
```env
# Database
MONGODB_URI=your_mongodb_connection_string

# Twilio (for OTP)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Razorpay (for payments)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

---

## 1. OTP APIs

### 1.1 Send OTP
**Endpoint:** `POST /api/v1/send-otp`

**Description:** Sends OTP to user's mobile number via SMS

**Request Body:**
```json
{
  "phoneNumber": "9876543210"
}
```

**Validation:**
- `phoneNumber` is required
- Must be exactly 10 digits
- Only numeric characters allowed

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "phoneNumber": "9876543210",
    "expiresAt": "2025-08-03T14:34:06.000Z"
  }
}
```

**Error Responses:**
```json
// Missing phone number
{
  "success": false,
  "message": "Please provide a phone number"
}

// Invalid phone number
{
  "success": false,
  "message": "Please provide a valid 10-digit phone number"
}

// Twilio error
{
  "success": false,
  "message": "Failed to send OTP. Please try again."
}
```

---

### 1.2 Verify OTP
**Endpoint:** `POST /api/v1/verify-otp`

**Description:** Verifies OTP and creates/updates user account

**Request Body:**
```json
{
  "phoneNumber": "9876543210",
  "otp": "123456"
}
```

**Validation:**
- `phoneNumber` is required (10 digits)
- `otp` is required (6 digits)

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP verified successfully. User created/updated.",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "phoneNumber": "9876543210",
    "isVerified": true,
    "isNewUser": true
  }
}
```

**Error Responses:**
```json
// Invalid OTP
{
  "success": false,
  "message": "Invalid OTP. Please try again."
}

// Expired OTP
{
  "success": false,
  "message": "OTP has expired. Please request a new OTP."
}

// No OTP found
{
  "success": false,
  "message": "No OTP found for this number. Please request a new OTP."
}
```

---

## 2. Booking APIs

### 2.1 Create Booking
**Endpoint:** `POST /api/v1/create-booking`

**Description:** Creates a new booking request

**Request Body:**
```json
{
  "userId": "507f1f77bcf86cd799439011",
  "numberOfProtectors": 2,
  "numberOfProtectees": 1,
  "dressCode": "formal",
  "carCount": 1,
  "pickupLocation": "123 Main Street, Mumbai, Maharashtra",
  "pickupDate": "2025-08-05",
  "pickupTime": "10:00",
  "duration": 8,
  "totalPrice": 5000
}
```

**Field Validations:**
- `userId`: Required, must be valid user ID
- `numberOfProtectors`: Required, minimum 1
- `numberOfProtectees`: Required, minimum 1
- `dressCode`: Required, must be one of: `['business_casual', 'formal', 'operator', 'casual']`
- `carCount`: Optional, default 0, minimum 0
- `pickupLocation`: Required, string
- `pickupDate`: Required, must be future date (YYYY-MM-DD format)
- `pickupTime`: Required, time string (HH:MM format)
- `duration`: Required, minimum 1 hour
- `totalPrice`: Required, minimum 0

**Success Response (201):**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "bookingId": "507f1f77bcf86cd799439012",
    "status": "pending",
    "totalPrice": 5000,
    "pickupDate": "2025-08-05T00:00:00.000Z",
    "pickupTime": "10:00",
    "duration": 8
  }
}
```

**Error Responses:**
```json
// Missing required fields
{
  "success": false,
  "message": "Please provide all required booking details: userId, numberOfProtectors, numberOfProtectees, dressCode, pickupLocation, pickupDate, pickupTime, duration, totalPrice"
}

// User not found
{
  "success": false,
  "message": "User not found"
}

// User not verified
{
  "success": false,
  "message": "Please verify your phone number first"
}

// Invalid dress code
{
  "success": false,
  "message": "Invalid dress code. Must be one of: Business_Casual, Business_Formal, , Operator, Tactical_Casual"
}

// Past pickup date
{
  "success": false,
  "message": "Pickup date must be in the future"
}
```

---

### 2.2 Confirm Booking (Initiate Payment)
**Endpoint:** `POST /api/v1/confirm-booking/:id`

**Description:** Confirms booking and creates Razorpay order for payment

**URL Parameters:**
- `id`: Booking ID

**Request Body:** None

**Success Response (200):**
```json
{
  "success": true,
  "message": "Booking confirmed. Proceed with payment.",
  "data": {
    "bookingId": "507f1f77bcf86cd799439012",
    "razorpayOrder": {
      "id": "order_razorpay_id_here",
      "amount": 500000,
      "currency": "INR"
    },
    "userDetails": {
      "phoneNumber": "9876543210",
      "email": "user@example.com"
    }
  }
}
```

**Error Responses:**
```json
// Booking not found
{
  "success": false,
  "message": "Booking not found"
}

// Invalid booking status
{
  "success": false,
  "message": "Cannot confirm booking. Current status: confirmed"
}
```

---

### 2.3 Verify Payment
**Endpoint:** `POST /api/v1/booking/verify-payment`

**Description:** Verifies Razorpay payment and updates booking status

**Request Body:**
```json
{
  "razorpay_order_id": "order_razorpay_id_here",
  "razorpay_payment_id": "pay_razorpay_payment_id",
  "razorpay_signature": "signature_from_razorpay",
  "bookingId": "507f1f77bcf86cd799439012"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Payment verified successfully. Booking confirmed!",
  "data": {
    "bookingId": "507f1f77bcf86cd799439012",
    "paymentStatus": "completed",
    "bookingStatus": "confirmed",
    "transactionId": "pay_razorpay_payment_id"
  }
}
```

**Error Responses:**
```json
// Missing payment details
{
  "success": false,
  "message": "Missing payment verification details"
}

// Payment verification failed
{
  "success": false,
  "message": "Payment verification failed"
}
```

---

### 2.4 Get User Bookings
**Endpoint:** `GET /api/v1/bookings?userId={userId}`

**Description:** Retrieves all bookings for a specific user

**Query Parameters:**
- `userId`: Required, user ID

**Success Response (200):**
```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "user": "507f1f77bcf86cd799439011",
      "numberOfProtectors": 2,
      "numberOfProtectees": 1,
      "dressCode": "formal",
      "carCount": 1,
      "pickupLocation": "123 Main Street, Mumbai",
      "pickupDate": "2025-08-05T00:00:00.000Z",
      "pickupTime": "10:00",
      "duration": 8,
      "totalPrice": 5000,
      "status": "confirmed",
      "payment": {
        "status": "completed",
        "transactionId": "pay_razorpay_payment_id",
        "paidAt": "2025-08-03T14:30:00.000Z"
      },
      "createdAt": "2025-08-03T14:25:00.000Z",
      "updatedAt": "2025-08-03T14:30:00.000Z"
    }
  ]
}
```

**Error Response:**
```json
// Missing userId
{
  "success": false,
  "message": "Please provide userId"
}
```

---

### 2.5 Get Specific Booking
**Endpoint:** `GET /api/v1/booking/:id`

**Description:** Retrieves details of a specific booking

**URL Parameters:**
- `id`: Booking ID

**Success Response (200):**
```json
{
  "success": true,
  "message": "Booking retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "phoneNumber": "9876543210",
      "isVerified": true
    },
    "numberOfProtectors": 2,
    "numberOfProtectees": 1,
    "dressCode": "formal",
    "carCount": 1,
    "pickupLocation": "123 Main Street, Mumbai",
    "pickupDate": "2025-08-05T00:00:00.000Z",
    "pickupTime": "10:00",
    "duration": 8,
    "totalPrice": 5000,
    "status": "confirmed",
    "payment": {
      "status": "completed",
      "transactionId": "pay_razorpay_payment_id",
      "paidAt": "2025-08-03T14:30:00.000Z"
    },
    "createdAt": "2025-08-03T14:25:00.000Z",
    "updatedAt": "2025-08-03T14:30:00.000Z"
  }
}
```

**Error Response:**
```json
// Booking not found
{
  "success": false,
  "message": "Booking not found"
}
```

---

## 3. Protector APIs

### 3.1 Get All Protectors
**Endpoint:** `GET /api/v1/protectors`

**Description:** Retrieves list of all available protectors

**Request Body:** None

**Success Response (200):**
```json
{
  "success": true,
  "message": "Protectors retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "John Doe",
      "img": "https://example.com/image.jpg",
      "description": "Experienced security professional"
    }
  ]
}
```

---

## 4. Data Models

### User Model
```javascript
{
  phoneNumber: String (required, unique),
  isVerified: Boolean (default: false),
  profile: {
    firstName: String,
    lastName: String,
    email: String,
    dateOfBirth: Date,
    gender: String (enum: ['male', 'female', 'other']),
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: String (default: 'India')
    }
  },
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

### Booking Model
```javascript
{
  user: ObjectId (ref: 'User', required),
  numberOfProtectors: Number (required, min: 1),
  numberOfProtectees: Number (required, min: 1),
  dressCode: String (enum: ['business_casual', 'formal', 'operator', 'casual'], required),
  carCount: Number (default: 0, min: 0),
  pickupLocation: String (required),
  pickupDate: Date (required),
  pickupTime: String (required),
  duration: Number (required, min: 1),
  totalPrice: Number (required, min: 0),
  payment: {
    status: String (enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending'),
    method: String (enum: ['card', 'upi', 'netbanking']),
    transactionId: String,
    paidAt: Date
  },
  status: String (enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rejected'], default: 'pending'),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 5. Frontend Integration Flow

### User Registration/Login Flow:
1. **Send OTP** → `POST /api/v1/send-otp`
2. **Verify OTP** → `POST /api/v1/verify-otp`
3. Store `userId` from response for future API calls

### Booking Flow:
1. **Create Booking** → `POST /api/v1/create-booking`
2. **Confirm Booking** → `POST /api/v1/confirm-booking/:id`
3. **Integrate Razorpay** using the order details from step 2
4. **Verify Payment** → `POST /api/v1/booking/verify-payment`

### View Bookings:
1. **Get User Bookings** → `GET /api/v1/bookings?userId={userId}`
2. **Get Specific Booking** → `GET /api/v1/booking/:id`

---

## 6. Error Handling

All APIs follow consistent error response format:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error"
}
```



