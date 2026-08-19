import { AttendanceRecord } from "../models/AttendanceRecord.js"
import { Student } from "../models/Student.js"

const calculateStats = async (studentId) => {
  const [present, absent] = await Promise.all([
    AttendanceRecord.countDocuments({ studentId, status: "present" }),
    AttendanceRecord.countDocuments({ studentId, status: "absent" }),
  ])
  const total = present + absent
  return { present, absent, percentage: total ? Math.round((present / total) * 100) : 0 }
}

export const getAttendance = async (req, res, next) => {
  try {
    const { studentId, subjectId, date, startDate, endDate, page, limit } = req.query
    const query = {}

    if (studentId) query.studentId = studentId
    if (subjectId) query.subjectId = subjectId
    if (date) query.date = date
    if (startDate || endDate) {
      query.date = {}
      if (startDate) query.date.$gte = startDate
      if (endDate) query.date.$lte = endDate
    }

    let cursor = AttendanceRecord.find(query).sort({ date: -1 })

    if (page && limit) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1)
      const limitNum = Math.max(1, parseInt(limit, 10) || 50)
      cursor = cursor.skip((pageNum - 1) * limitNum).limit(limitNum)
    }

    const attendanceRecords = await cursor.lean()
    const totalRecords = await AttendanceRecord.countDocuments(query)

    res.json({
      attendanceRecords,
      totalRecords,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : totalRecords,
    })
  } catch (error) {
    next(error)
  }
}

export const getAttendanceByStudent = async (req, res, next) => {
  try {
    const { studentId } = req.params
    const [attendanceRecords, stats] = await Promise.all([
      AttendanceRecord.find({ studentId }).sort({ date: -1 }).lean(),
      calculateStats(studentId),
    ])
    res.json({ attendanceRecords, stats })
  } catch (error) {
    next(error)
  }
}

export const getAttendanceBySubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params
    const attendanceRecords = await AttendanceRecord.find({ subjectId }).sort({ date: -1 }).lean()
    res.json({ attendanceRecords })
  } catch (error) {
    next(error)
  }
}

export const getAttendanceByDate = async (req, res, next) => {
  try {
    const { date } = req.params
    const attendanceRecords = await AttendanceRecord.find({ date }).sort({ studentName: 1 }).lean()
    res.json({ attendanceRecords })
  } catch (error) {
    next(error)
  }
}

export const markAttendance = async (req, res, next) => {
  try {
    const { records = [] } = req.body

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "Records array is required" })
    }

    const validRecords = records.filter(
      (r) => r.studentId && r.subjectId && r.date && ["present", "absent"].includes(r.status),
    )

    if (validRecords.length === 0) {
      return res.status(400).json({ message: "No valid attendance records provided" })
    }

    const operations = validRecords.map((record) => {
      const id = `${record.date}-${record.studentId}-${record.subjectId}`

      return {
        updateOne: {
          filter: { id },
          update: {
            $set: {
              id,
              studentId: record.studentId,
              studentName: record.studentName || "Student",
              date: record.date,
              subjectId: record.subjectId,
              subjectName: record.subjectName || "Subject",
              status: record.status,
            },
          },
          upsert: true,
        },
      }
    })

    await AttendanceRecord.bulkWrite(operations)
    const attendanceRecords = await AttendanceRecord.find().sort({ date: -1 }).lean()
    res.status(201).json({ attendanceRecords })
  } catch (error) {
    next(error)
  }
}

export const getOverallStats = async (_req, res, next) => {
  try {
    const [totalStudents, statsAggregation] = await Promise.all([
      Student.countDocuments(),
      AttendanceRecord.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ])

    let presentCount = 0
    let absentCount = 0

    statsAggregation.forEach((item) => {
      if (item._id === "present") presentCount = item.count
      if (item._id === "absent") absentCount = item.count
    })

    const totalRecords = presentCount + absentCount
    const overallPercentage = totalRecords ? Math.round((presentCount / totalRecords) * 100) : 0

    res.json({
      totalStudents,
      totalRecords,
      presentCount,
      absentCount,
      overallPercentage,
    })
  } catch (error) {
    next(error)
  }
}

export const getAnalyticsSummary = async (_req, res, next) => {
  try {
    const summary = await AttendanceRecord.aggregate([
      {
        $facet: {
          bySubject: [
            {
              $group: {
                _id: { subjectId: "$subjectId", subjectName: "$subjectName" },
                present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } },
                absent: { $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] } },
                total: { $sum: 1 },
              },
            },
            { $sort: { "_id.subjectName": 1 } },
          ],
          byDate: [
            {
              $group: {
                _id: "$date",
                present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } },
                absent: { $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] } },
                total: { $sum: 1 },
              },
            },
            { $sort: { _id: -1 } },
            { $limit: 14 },
          ],
        },
      },
    ])

    res.json({ summary: summary[0] || { bySubject: [], byDate: [] } })
  } catch (error) {
    next(error)
  }
}

export const deleteAttendanceRecord = async (req, res, next) => {
  try {
    const { id } = req.params
    const record = await AttendanceRecord.findOneAndDelete({ id })

    if (!record) {
      return res.status(404).json({ message: "Attendance record not found" })
    }

    res.json({ message: "Attendance record deleted successfully" })
  } catch (error) {
    next(error)
  }
}
