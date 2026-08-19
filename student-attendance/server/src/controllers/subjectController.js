import { Subject } from "../models/Subject.js"
import { AttendanceRecord } from "../models/AttendanceRecord.js"

export const getSubjects = async (_req, res, next) => {
  try {
    const subjects = await Subject.find().sort({ publicId: 1 }).lean()
    res.json({
      subjects: subjects.map((subject) => ({
        id: subject.publicId,
        name: subject.name,
      })),
    })
  } catch (error) {
    next(error)
  }
}

export const createSubject = async (req, res, next) => {
  try {
    const { name } = req.body

    if (!name?.trim()) {
      return res.status(400).json({ message: "Subject name is required" })
    }

    const trimmedName = name.trim()
    const existing = await Subject.findOne({ name: new RegExp(`^${trimmedName}$`, "i") }).lean()

    if (existing) {
      return res.status(409).json({ message: "Subject already exists" })
    }

    const [lastSubject, count] = await Promise.all([
      Subject.findOne({}, { publicId: 1 }).sort({ createdAt: -1 }).lean(),
      Subject.countDocuments(),
    ])
    const maxId = Math.max(Number(lastSubject?.publicId) || 0, count)
    const nextPublicId = String(maxId + 1)

    const subject = await Subject.create({
      publicId: nextPublicId,
      name: trimmedName,
    })

    res.status(201).json({
      subject: {
        id: subject.publicId,
        name: subject.name,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const updateSubject = async (req, res, next) => {
  try {
    const { id } = req.params
    const { name } = req.body

    if (!name?.trim()) {
      return res.status(400).json({ message: "Subject name is required" })
    }

    const subject = await Subject.findOne({ publicId: id })
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" })
    }

    subject.name = name.trim()
    await subject.save()

    res.json({
      subject: {
        id: subject.publicId,
        name: subject.name,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const deleteSubject = async (req, res, next) => {
  try {
    const { id } = req.params

    const subject = await Subject.findOneAndDelete({ publicId: id })
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" })
    }

    await AttendanceRecord.deleteMany({ subjectId: id })

    res.json({ message: "Subject and associated records removed successfully" })
  } catch (error) {
    next(error)
  }
}
