// Entry point: load settings, connect to MongoDB, start listening.
require('dotenv').config({ quiet: true });
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error('❌ Missing MONGO_URI or JWT_SECRET. Copy server/.env.example to server/.env');
  process.exit(1);
}

connectDB(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`🚀 API running at http://localhost:${PORT}`));
});
