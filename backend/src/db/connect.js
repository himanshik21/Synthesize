import mongoose from "mongoose";
import { env } from "../config/env.js";

export async function connectDb() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.mongoUri, { dbName: env.dbName, serverSelectionTimeoutMS: 8000 });
  console.log(`MongoDB connected (${env.dbName})`);
}
