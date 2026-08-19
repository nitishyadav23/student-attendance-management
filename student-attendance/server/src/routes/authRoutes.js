import express from "express"
import {
  getMe,
  loginUser,
  registerUser,
  provisionUser,
  getAllUsers,
  updateUserCredentials,
  deleteUserCredentials,
} from "../controllers/authController.js"
import { protect, requireAuth } from "../middleware/authMiddleware.js"

const router = express.Router()

router.post("/login", loginUser)
router.post("/register", registerUser)
router.post("/provision", provisionUser)
router.get("/users", getAllUsers)
router.put("/users/:id", updateUserCredentials)
router.delete("/users/:id", deleteUserCredentials)
router.get("/me", protect, requireAuth, getMe)

export default router
