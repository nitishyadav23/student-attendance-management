import mongoose from "mongoose"

const attendanceRecordSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    date: { type: String, required: true, index: true },
    subjectId: { type: String, required: true, index: true },
    subjectName: { type: String, required: true },
    status: { type: String, enum: ["present", "absent"], required: true },
  },
  { timestamps: true },
)

attendanceRecordSchema.index({ date: 1, studentId: 1, subjectId: 1 }, { unique: true })
attendanceRecordSchema.index({ studentId: 1, date: -1 })
attendanceRecordSchema.index({ subjectId: 1, date: -1 })
attendanceRecordSchema.index({ date: -1, status: 1 })

export const AttendanceRecord = mongoose.model("AttendanceRecord", attendanceRecordSchema)
