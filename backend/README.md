# Protector-app Backend

This is the backend for the Protector-app, built with Node.js, Express, and MongoDB.

## Prerequisites

- Node.js (v14 or higher recommended)
- npm (comes with Node.js)
- MongoDB database (local or Atlas)

## Setup Instructions

1. **Clone the repository**

   ```
   git clone <your-repo-url>
   cd Protector-app/backend
   ```

2. **Install dependencies**

   ```
   npm install
   ```

3. **Configure environment variables**

   - Create a `.env` file in the `backend` folder (see `.env.example` if available).
   - Example:
     ```
     PORT=3000
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret
     ```

4. **Start the server**

   ```
   npm start
   ```

   Or, for development with auto-reload:

   ```
   npx nodemon index.js
   ```

5. **API Endpoints**
   - `GET /api/v1/protectors` — Get all protectors (name, image, description)

## Project Structure

```
backend/
  config/           # Database config
  controllers/      # Route controllers
  middleware/       # Express middleware
  models/           # Mongoose models
  routes/           # Express routes
  index.js          # Main server file
  .env              # Environment variables
  .gitignore        # Git ignore file
```

## Notes

- Make sure MongoDB is running and the URI in `.env` is correct.
- You can use Postman or cURL to test the API endpoints.

---

Feel free to contribute or raise issues!
