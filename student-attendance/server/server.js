import cors from "cors"
import dotenv from "dotenv"
import express from "express"
import mongoose from "mongoose"
import process from "node:process"

import { connectDB } from "./src/config/db.js"
import { seedDatabase } from "./src/data/seedData.js"
import { errorHandler, notFound } from "./src/middleware/errorMiddleware.js"

import authRoutes from "./src/routes/authRoutes.js"
import studentRoutes from "./src/routes/studentRoutes.js"
import subjectRoutes from "./src/routes/subjectRoutes.js"
import attendanceRoutes from "./src/routes/attendanceRoutes.js"

dotenv.config()

const app = express()
const PORT = Number(process.env.PORT || 5000)

app.use(cors({ origin: process.env.CLIENT_URL || "http://127.0.0.1:5173" }))
app.use(express.json())

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Student attendance API is active",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  })
})

// Mount API routes
app.use("/api/auth", authRoutes)
app.use("/api/students", studentRoutes)
app.use("/api/subjects", subjectRoutes)
app.use("/api/attendance", attendanceRoutes)

// Error handling middlewares
app.use(notFound)
app.use(errorHandler)

const startServer = async () => {
  await connectDB()
  await seedDatabase()

  app.listen(PORT, () => {
    console.log(`Student attendance API running on http://localhost:${PORT}`)
  })
}

startServer().catch((error) => {
  console.error("Failed to start backend server:", error.message)
  process.exit(1)
})
