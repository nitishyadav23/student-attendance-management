import mongoose from "mongoose"

const subjectSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true },
)

export const Subject = mongoose.model("Subject", subjectSchema)
