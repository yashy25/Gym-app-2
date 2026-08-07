const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gym-buddy';
  try {
    await mongoose.connect(uri);
    console.log(`[db] connected to MongoDB at ${uri}`);
  } catch (err) {
    console.error('[db] MongoDB connection failed:', err.message);
    console.error('[db] Set MONGODB_URI in backend/.env to point at a running MongoDB instance.');
    process.exit(1);
  }
}

module.exports = connectDB;
