import { AttendanceRecord } from "../models/AttendanceRecord.js"
import { Student } from "../models/Student.js"
import { Subject } from "../models/Subject.js"
import { User } from "../models/User.js"

const initialUsers = [
  {
    publicId: "1",
    name: "Education Platform Admin",
    email: "admin@example.com",
    password: "password",
    role: "admin",
    institution: "EduPlatform Central Administrative",
    department: "Executive Academic Directorate",
    issuedBy: "Education Platform HQ Authority",
  },
  {
    publicId: "2",
    name: "Rajesh Sharma",
    email: "teacher@example.com",
    password: "password",
    role: "teacher",
    institution: "St. Mark Senior Academy",
    department: "Computer Science Dept",
    issuedBy: "EduPlatform Central Administrative",
  },
  {
    publicId: "3",
    name: "Ananya Verma",
    email: "student@example.com",
    password: "password",
    role: "student",
    institution: "St. Mark Senior Academy",
    department: "Information Technology Dept",
    issuedBy: "School Administration Office",
  },
]

const students = [
  { publicId: "1", name: "Rahul Deshmukh", email: "rahuldeshmukh@gmail.com" },
  { publicId: "2", name: "Simran Chatterjee", email: "simranchatterjee@gmail.com" },
  { publicId: "3", name: "Aman Kapoor", email: "amankapoor@gmail.com" },
  { publicId: "4", name: "Nandini Iyer", email: "nandiniiyer@gmail.com" },
  { publicId: "5", name: "Kunal Aggarwal", email: "kunalaggarwal@gmail.com" },
  { publicId: "6", name: "Tanvi Desai", email: "tanvidesai@gmail.com" },
  { publicId: "7", name: "Deepak Sinha", email: "deepaksinha@gmail.com" },
  { publicId: "8", name: "Rhea Menon", email: "rheamenon@gmail.com" },
  { publicId: "9", name: "Mohit Bhatia", email: "mohitbhatia@gmail.com" },
  { publicId: "10", name: "Avni Kaul", email: "avnikaul@gmail.com" },
  { publicId: "11", name: "Saurav Mishra", email: "sauravmishra@gmail.com" },
  { publicId: "12", name: "Palak Jain", email: "palakjain@gmail.com" },
  { publicId: "13", name: "Vikram Reddy", email: "vikramreddy@gmail.com" },
  { publicId: "14", name: "Asmita Dutta", email: "asmitadutta@gmail.com" },
  { publicId: "15", name: "Parth Sen", email: "parthsen@gmail.com" },
  { publicId: "16", name: "Juhi Malhotra", email: "juhimalhotra@gmail.com" },
  { publicId: "17", name: "Naveen Saxena", email: "naveensaxena@gmail.com" },
  { publicId: "18", name: "Bhavya Kohli", email: "bhavyakohli@gmail.com" },
  { publicId: "19", name: "Rajat Ahuja", email: "rajatahuja@gmail.com" },
  { publicId: "20", name: "Snehal Kaur", email: "snehalkaur@gmail.com" },
  { publicId: "21", name: "Tarun Bhalla", email: "tarunbhalla@gmail.com" },
  { publicId: "22", name: "Kavya Sengupta", email: "kavyasengupta@gmail.com" },
  { publicId: "23", name: "Pranav Joshi", email: "pranavjoshi@gmail.com" },
  { publicId: "24", name: "Mitali Rane", email: "mitalirane@gmail.com" },
  { publicId: "25", name: "Ashwin Nambiar", email: "ashwinnambiar@gmail.com" },
  { publicId: "26", name: "Rekha Kulkarni", email: "rekhakulkarni@gmail.com" },
  { publicId: "27", name: "Gaurav Patil", email: "gauravpatil@gmail.com" },
  { publicId: "28", name: "Chhavi Yadav", email: "chhaviyadav@gmail.com" },
  { publicId: "29", name: "Harshit Chopra", email: "harshitchopra@gmail.com" },
  { publicId: "30", name: "Vedika Rawat", email: "vedikarawat@gmail.com" },
]

const subjects = [
  { publicId: "1", name: "Computer Science" },
  { publicId: "2", name: "Information Technology" },
  { publicId: "3", name: "Data Structures" },
  { publicId: "4", name: "Algorithms" },
  { publicId: "5", name: "Web Development" },
  { publicId: "6", name: "Operating Systems" },
  { publicId: "7", name: "Database Management" },
  { publicId: "8", name: "Software Engineering" },
  { publicId: "9", name: "Computer Networks" },
  { publicId: "10", name: "Artificial Intelligence" },
]

const generateAttendance = () => {
  const records = []
  const today = new Date()

  for (let i = 0; i < 30; i += 1) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateString = date.toISOString().split("T")[0]

    students.forEach((student) => {
      subjects.forEach((subject) => {
        const shouldCreate = (Number(student.publicId) + Number(subject.publicId) + i) % 3 === 0

        if (shouldCreate) {
          records.push({
            id: `${dateString}-${student.publicId}-${subject.publicId}`,
            studentId: student.publicId,
            studentName: student.name,
            date: dateString,
            subjectId: subject.publicId,
            subjectName: subject.name,
            status: (Number(student.publicId) + Number(subject.publicId) + i) % 5 === 0 ? "absent" : "present",
          })
        }
      })
    })
  }

  return records
}

export const seedDatabase = async () => {
  try {
    const [studentCount, subjectCount, attendanceCount] = await Promise.all([
      Student.countDocuments(),
      Subject.countDocuments(),
      AttendanceRecord.countDocuments(),
    ])

    for (const u of initialUsers) {
      const existing = await User.findOne({ email: u.email })
      if (!existing) {
        const allUsers = await User.find({}, { publicId: 1 }).lean()
        const nextPublicId = String(Math.max(0, ...allUsers.map((usr) => Number(usr.publicId) || 0)) + 1)
        await User.create({
          ...u,
          publicId: nextPublicId,
        })
      } else {
        existing.role = u.role
        existing.institution = u.institution || existing.institution
        existing.department = u.department || existing.department
        existing.issuedBy = u.issuedBy || existing.issuedBy
        await existing.save()
      }
    }

    if (studentCount === 0) {
      await Student.insertMany(students)
    }

    if (subjectCount === 0) {
      await Subject.insertMany(subjects)
    }

    if (attendanceCount === 0) {
      await AttendanceRecord.insertMany(generateAttendance())
    }
  } catch (error) {
    console.warn("Database seeding skipped or partial:", error.message)
  }
}

