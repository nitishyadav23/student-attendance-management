import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"
import { api, getApiErrorMessage } from "../services/api"

const AttendanceContext = createContext()

export const AttendanceProvider = ({ children }) => {
  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [studentsResponse, subjectsResponse, attendanceResponse] = await Promise.all([
        api.get("/students"),
        api.get("/subjects"),
        api.get("/attendance"),
      ])

      setStudents(studentsResponse.data.students || [])
      setSubjects(subjectsResponse.data.subjects || [])
      setAttendanceRecords(attendanceResponse.data.attendanceRecords || [])
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load attendance data from the server"))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const markAttendance = useCallback(async (records) => {
    try {
      setLoading(true)
      const { data } = await api.post("/attendance", { records })
      setAttendanceRecords(data.attendanceRecords)
      toast.success("Attendance marked successfully")
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to mark attendance"))
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const addStudent = useCallback(async (student) => {
    try {
      setLoading(true)
      const { data } = await api.post("/students", student)
      setStudents((currentStudents) => [...currentStudents, data.student].sort((a, b) => a.name.localeCompare(b.name)))
      toast.success("Student added successfully")
      return data.student
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to add student"))
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteStudent = useCallback(async (studentId) => {
    try {
      setLoading(true)
      await api.delete(`/students/${studentId}`)
      setStudents((currentStudents) => currentStudents.filter((s) => s.id !== studentId))
      setAttendanceRecords((records) => records.filter((r) => r.studentId !== studentId))
      toast.success("Student deleted successfully")
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete student"))
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const addSubject = useCallback(async (subjectName) => {
    try {
      setLoading(true)
      const { data } = await api.post("/subjects", { name: subjectName })
      setSubjects((currentSubjects) => [...currentSubjects, data.subject])
      toast.success("Subject added successfully")
      return data.subject
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to add subject"))
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteSubject = useCallback(async (subjectId) => {
    try {
      setLoading(true)
      await api.delete(`/subjects/${subjectId}`)
      setSubjects((currentSubjects) => currentSubjects.filter((s) => s.id !== subjectId))
      setAttendanceRecords((records) => records.filter((r) => r.subjectId !== subjectId))
      toast.success("Subject deleted successfully")
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete subject"))
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAttendanceByStudent = useCallback(async (studentId) => {
    setLoading(true)
    try {
      const { data } = await api.get(`/attendance/student/${studentId}`)
      return data.attendanceRecords
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAttendanceBySubject = useCallback(async (subjectId) => {
    setLoading(true)
    try {
      const { data } = await api.get(`/attendance/subject/${subjectId}`)
      return data.attendanceRecords
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAttendanceByDate = useCallback(async (date) => {
    setLoading(true)
    try {
      const { data } = await api.get(`/attendance/date/${date}`)
      return data.attendanceRecords
    } finally {
      setLoading(false)
    }
  }, [])

  const getAttendanceStats = useCallback(
    (studentId) => {
      const studentRecords = attendanceRecords.filter((record) => record.studentId === studentId)
      const present = studentRecords.filter((record) => record.status === "present").length
      const absent = studentRecords.filter((record) => record.status === "absent").length
      const total = present + absent
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0

      return { present, absent, percentage }
    },
    [attendanceRecords],
  )

  const exportToCSV = useCallback((records) => {
    const headers = ["Student Name", "Subject", "Date", "Status"]
    const rows = records.map((record) => [record.studentName, record.subjectName, record.date, record.status])
    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")

    link.setAttribute("href", url)
    link.setAttribute("download", `attendance_report_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast.success("Report exported successfully")
  }, [])

  const value = useMemo(
    () => ({
      students,
      subjects,
      attendanceRecords,
      loading,
      markAttendance,
      addStudent,
      deleteStudent,
      addSubject,
      deleteSubject,
      refreshData: fetchData,
      fetchAttendanceByStudent,
      fetchAttendanceBySubject,
      fetchAttendanceByDate,
      getAttendanceStats,
      exportToCSV,
    }),
    [
      students,
      subjects,
      attendanceRecords,
      loading,
      markAttendance,
      addStudent,
      deleteStudent,
      addSubject,
      deleteSubject,
      fetchData,
      fetchAttendanceByStudent,
      fetchAttendanceBySubject,
      fetchAttendanceByDate,
      getAttendanceStats,
      exportToCSV,
    ],
  )

  return <AttendanceContext.Provider value={value}>{children}</AttendanceContext.Provider>
}

export const useAttendance = () => {
  const context = useContext(AttendanceContext)
  if (context === undefined) {
    throw new Error("useAttendance must be used within an AttendanceProvider")
  }
  return context
}
