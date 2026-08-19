import jwt from "jsonwebtoken"
import process from "node:process"

const JWT_SECRET = process.env.JWT_SECRET || "fallback_jwt_secret_key_student_attendance"
const JWT_EXPIRES_IN = "7d"

export const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET)
}
