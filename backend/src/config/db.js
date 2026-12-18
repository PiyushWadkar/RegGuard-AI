import dns from "node:dns";
import mongoose from "mongoose";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MongoDB skipped: MONGODB_URI is not set.");
    return false;
  }
  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.warn(`MongoDB connection failed: ${error.message}`);
    console.warn("The API will still run, but report persistence is disabled.");
    return false;
  }
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}
