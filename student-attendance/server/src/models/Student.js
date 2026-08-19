import mongoose from "mongoose"

const studentSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true },
)

export const Student = mongoose.model("Student", studentSchema)
