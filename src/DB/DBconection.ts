import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ path: "./src/config/.env", quiet: true });
const DBConnection = async () => {
  try {
    await mongoose.connect(process.env.DB_URL as string, {
      serverSelectionTimeoutMS: 30000,
    });
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection error:", error);
  }
};

export default DBConnection;
