// Connects to MongoDB using Mongoose.
// The connection string comes from the MONGO_URI environment variable (.env file).
const mongoose = require('mongoose');

async function connectDB(uri) {
  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   Is MongoDB running? Check MONGO_URI in server/.env');
    process.exit(1); // stop the server: the app cannot work without a database
  }
}

module.exports = connectDB;
