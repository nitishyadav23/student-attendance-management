import { createContext, useContext, useState, useEffect } from "react"
import { toast } from "react-toastify"
import { useAuth } from "../context/AuthContext";



//  data
const Students = [
  { id: "1", name: "Rahul Deshmukh", email: "rahuldeshmukh@gmail.com" },
  { id: "2", name: "Simran Chatterjee", email: "simranchatterjee@gmail.com" },
  { id: "3", name: "Aman Kapoor", email: "amankapoor@gmail.com" },
  { id: "4", name: "Nandini Iyer", email: "nandiniiyer@gmail.com" },
  { id: "5", name: "Kunal Aggarwal", email: "kunalaggarwal@gmail.com" },
  { id: "6", name: "Tanvi Desai", email: "tanvidesai@gmail.com" },
  { id: "7", name: "Deepak Sinha", email: "deepaksinha@gmail.com" },
  { id: "8", name: "Rhea Menon", email: "rheamenon@gmail.com" },
  { id: "9", name: "Mohit Bhatia", email: "mohitbhatia@gmail.com" },
  { id: "10", name: "Avni Kaul", email: "avnikaul@gmail.com" },
  { id: "11", name: "Saurav Mishra", email: "sauravmishra@gmail.com" },
  { id: "12", name: "Palak Jain", email: "palakjain@gmail.com" },
  { id: "13", name: "Vikram Reddy", email: "vikramreddy@gmail.com" },
  { id: "14", name: "Asmita Dutta", email: "asmitadutta@gmail.com" },
  { id: "15", name: "Parth Sen", email: "parthsen@gmail.com" },
  { id: "16", name: "Juhi Malhotra", email: "juhimalhotra@gmail.com" },
  { id: "17", name: "Naveen Saxena", email: "naveensaxena@gmail.com" },
  { id: "18", name: "Bhavya Kohli", email: "bhavyakohli@gmail.com" },
  { id: "19", name: "Rajat Ahuja", email: "rajatahuja@gmail.com" },
  { id: "20", name: "Snehal Kaur", email: "snehalkaur@gmail.com" },
  { id: "21", name: "Tarun Bhalla", email: "tarunbhalla@gmail.com" },
  { id: "22", name: "Kavya Sengupta", email: "kavyasengupta@gmail.com" },
  { id: "23", name: "Pranav Joshi", email: "pranavjoshi@gmail.com" },
  { id: "24", name: "Mitali Rane", email: "mitalirane@gmail.com" },
  { id: "25", name: "Ashwin Nambiar", email: "ashwinnambiar@gmail.com" },
  { id: "26", name: "Rekha Kulkarni", email: "rekhakulkarni@gmail.com" },
  { id: "27", name: "Gaurav Patil", email: "gauravpatil@gmail.com" },
  { id: "28", name: "Chhavi Yadav", email: "chhaviyadav@gmail.com" },
  { id: "29", name: "Harshit Chopra", email: "harshitchopra@gmail.com" },
  { id: "30", name: "Vedika Rawat", email: "vedikarawat@gmail.com" }
];


const Subjects = [
  { id: "1", name: "Computer Science" },
  { id: "2", name: "Information Technology" },
  { id: "3", name: "Data Structures" },
  { id: "4", name: "Algorithms" },
  { id: "5", name: "Web Development" },
  { id: "6", name: "Operating Systems" },
  { id: "7", name: "Database Management" },
  { id: "8", name: "Software Engineering" },
  { id: "9", name: "Computer Networks" },
  { id: "10", name: "Artificial Intelligence" }
];


// Generate some  attendance records
const generateAttendance = () => {
  const records = []
  const today = new Date()

  // Generate records for the last 30 days
  for (let i = 0; i < 30; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateString = date.toISOString().split("T")[0]

    // For each student and subject
    Students.forEach((student) => {
      Subjects.forEach((subject) => {
        // Only generate some records (not for every day/subject)
        if (Math.random() > 0.7) {
          records.push({
            id: `${date}-${student.id}-${subject.id}`,
            studentId: student.id,
            studentName: student.name,
            date: dateString,
            subjectId: subject.id,
            subjectName: subject.name,
            status: Math.random() > 0.2 ? "present" : "absent", // 80% chance of being present
          })
        }
      })
    })
  }

  return records
}

const AttendanceRecords = generateAttendance()

const AttendanceContext = createContext()

export const AttendanceProvider = ({ children }) => {
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In a real app, these would be API calls
    const fetchData = async () => {
      try {
        setLoading(true)
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        setStudents(Students)
        setSubjects(Subjects)
        setAttendanceRecords(AttendanceRecords)
      } catch (error) {
        toast.error("Failed to fetch data")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const markAttendance = async (records) => {
    try {
      setLoading(true)
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newRecords = records.map((record) => ({
        ...record,
        id: `${record.date}-${record.studentId}-${record.subjectId}`,
      }))

      // Update local state - in a real app, this would be an API call
      setAttendanceRecords((prev) => {
        // Remove any existing records for the same date/student/subject
        const filtered = prev.filter(
          (r) =>
            !newRecords.some(
              (nr) => nr.date === r.date && nr.studentId === r.studentId && nr.subjectId === r.subjectId,
            ),
        )

        // Add the new records
        return [...filtered, ...newRecords]
      })

      toast.success("Attendance marked successfully")
    } catch (error) {
      toast.error("Failed to mark attendance")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAttendanceByStudent = async (studentId) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500))
      const filtered = attendanceRecords.filter((record) => record.studentId === studentId)
      return filtered
    } finally {
      setLoading(false)
    }
  }

  const fetchAttendanceBySubject = async (subjectId) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500))
      const filtered = attendanceRecords.filter((record) => record.subjectId === subjectId)
      return filtered
    } finally {
      setLoading(false)
    }
  }

  const fetchAttendanceByDate = async (date) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500))
      const filtered = attendanceRecords.filter((record) => record.date === date)
      return filtered
    } finally {
      setLoading(false)
    }
  }

  const getAttendanceStats = (studentId) => {
    const studentRecords = attendanceRecords.filter((record) => record.studentId === studentId)
    const present = studentRecords.filter((record) => record.status === "present").length
    const absent = studentRecords.filter((record) => record.status === "absent").length
    const total = present + absent
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0

    return { present, absent, percentage }
  }

  const exportToCSV = (records) => {
    // Create CSV content
    const headers = ["Student Name", "Subject", "Date", "Status"]
    const rows = records.map((record) => [record.studentName, record.subjectName, record.date, record.status])

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")

    // Create a blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `attendance_report_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast.success("Report exported successfully")
  }

  return (
    <AttendanceContext.Provider
      value={{
        students,
        subjects,
        attendanceRecords,
        loading,
        markAttendance,
        fetchAttendanceByStudent,
        fetchAttendanceBySubject,
        fetchAttendanceByDate,
        getAttendanceStats,
        exportToCSV,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  )
}

export const useAttendance = () => {
  const context = useContext(AttendanceContext)
  if (context === undefined) {
    throw new Error("useAttendance must be used within an AttendanceProvider")
  }
  return context
}

