const mongoose = require("mongoose");

async function connectDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set. Add it to server/.env before starting the server.");
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`MongoDB connected successfully: ${mongoose.connection.name}`);
}

module.exports = connectDatabase;
