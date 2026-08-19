import express from "express"
import {
  deleteAttendanceRecord,
  getAnalyticsSummary,
  getAttendance,
  getAttendanceByDate,
  getAttendanceByStudent,
  getAttendanceBySubject,
  getOverallStats,
  markAttendance,
} from "../controllers/attendanceController.js"
import { authorize, protect, requireAuth } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get("/", getAttendance)
router.post("/", protect, requireAuth, authorize("admin", "teacher"), markAttendance)
router.get("/stats", getOverallStats)
router.get("/analytics/summary", getAnalyticsSummary)
router.get("/student/:studentId", getAttendanceByStudent)
router.get("/subject/:subjectId", getAttendanceBySubject)
router.get("/date/:date", getAttendanceByDate)
router.delete("/:id", protect, requireAuth, authorize("admin", "teacher"), deleteAttendanceRecord)

export default router
