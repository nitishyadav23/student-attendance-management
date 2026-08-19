import express from "express"
import { createSubject, deleteSubject, getSubjects, updateSubject } from "../controllers/subjectController.js"
import { authorize, protect, requireAuth } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get("/", getSubjects)
router.post("/", protect, requireAuth, authorize("admin", "teacher"), createSubject)
router.put("/:id", protect, requireAuth, authorize("admin", "teacher"), updateSubject)
router.delete("/:id", protect, requireAuth, authorize("admin", "teacher"), deleteSubject)

export default router
