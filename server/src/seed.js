// Creates the admin account (sign-up only creates students).
// Run with:  npm run seed
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  if (await User.exists({ email: 'admin@campus.edu' })) {
    console.log('Admin already exists');
  } else {
    await User.create({ name: 'Campus Admin', email: 'admin@campus.edu', password: 'admin123', role: 'admin' });
    console.log('✅ Admin created: admin@campus.edu / admin123');
  }
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err.message);
  process.exit(1);
});
