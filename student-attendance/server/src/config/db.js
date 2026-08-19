import mongoose from "mongoose"
import process from "node:process"

export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/student_attendance"

  mongoose.set("strictQuery", true)

  mongoose.connection.on("connected", () => {
    console.log("MongoDB connection established")
  })

  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err.message)
  })

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB connection lost. Reconnecting...")
  })

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    })
  } catch (error) {
    console.warn("MongoDB connection initial attempt failed:", error.message)
    console.warn("Ensure MongoDB service is running locally on mongodb://127.0.0.1:27017 or set MONGODB_URI.")
  }
}


