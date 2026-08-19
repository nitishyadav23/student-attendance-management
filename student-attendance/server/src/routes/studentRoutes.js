import express from "express"
import { createStudent, deleteStudent, getStudents, updateStudent } from "../controllers/studentController.js"
import { authorize, protect, requireAuth } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get("/", getStudents)
router.post("/", protect, requireAuth, authorize("admin", "teacher"), createStudent)
router.put("/:id", protect, requireAuth, authorize("admin", "teacher"), updateStudent)
router.delete("/:id", protect, requireAuth, authorize("admin", "teacher"), deleteStudent)

export default router
