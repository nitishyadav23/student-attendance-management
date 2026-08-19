import { Student } from "../models/Student.js"
import { AttendanceRecord } from "../models/AttendanceRecord.js"

export const getStudents = async (_req, res, next) => {
  try {
    const students = await Student.find().sort({ name: 1 }).lean()
    res.json({
      students: students.map((student) => ({
        id: student.publicId,
        name: student.name,
        email: student.email,
      })),
    })
  } catch (error) {
    next(error)
  }
}

export const createStudent = async (req, res, next) => {
  try {
    const { name, email } = req.body

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ message: "Student name and email are required" })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existingStudent = await Student.findOne({ email: normalizedEmail }).lean()

    if (existingStudent) {
      return res.status(409).json({ message: "A student with this email already exists" })
    }

    const [lastStudent, count] = await Promise.all([
      Student.findOne({}, { publicId: 1 }).sort({ createdAt: -1 }).lean(),
      Student.countDocuments(),
    ])
    const maxId = Math.max(Number(lastStudent?.publicId) || 0, count)
    const nextPublicId = String(maxId + 1)

    const student = await Student.create({
      publicId: nextPublicId,
      name: name.trim(),
      email: normalizedEmail,
    })

    res.status(201).json({
      student: {
        id: student.publicId,
        name: student.name,
        email: student.email,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params
    const { name, email } = req.body

    const student = await Student.findOne({ publicId: id })
    if (!student) {
      return res.status(404).json({ message: "Student not found" })
    }

    if (name?.trim()) student.name = name.trim()
    if (email?.trim()) student.email = email.trim().toLowerCase()

    await student.save()

    res.json({
      student: {
        id: student.publicId,
        name: student.name,
        email: student.email,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params

    const student = await Student.findOneAndDelete({ publicId: id })
    if (!student) {
      return res.status(404).json({ message: "Student not found" })
    }

    // Clean up associated attendance records
    await AttendanceRecord.deleteMany({ studentId: id })

    res.json({ message: "Student and associated records removed successfully" })
  } catch (error) {
    next(error)
  }
}
