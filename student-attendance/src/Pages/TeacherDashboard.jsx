import { useState, useEffect } from "react"
import { useAttendance } from "../context/AttendanceContext"
import { toast } from "react-toastify"
import { Calendar, Download, Filter, RefreshCw } from "react-feather"

const TeacherDashboard = () => {
  const { students, subjects, loading, markAttendance, exportToCSV, attendanceRecords } = useAttendance()

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [selectedSubject, setSelectedSubject] = useState("")
  const [attendanceData, setAttendanceData] = useState({})
  const [filteredStudents, setFilteredStudents] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Initialize attendance data when students or selected subject changes
  useEffect(() => {
    if (students.length > 0) {
      const initialData = {}
      students.forEach((student) => {
        initialData[student.id] = ""
      })
      setAttendanceData(initialData)
      setFilteredStudents(students)
    }
  }, [students])

  // Filter students based on search term
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredStudents(students)
    } else {
      const filtered = students.filter((student) => student.name.toLowerCase().includes(searchTerm.toLowerCase()))
      setFilteredStudents(filtered)
    }
  }, [searchTerm, students])

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: status,
    }))
  }

  const handleSubmit = async () => {
    if (!selectedSubject) {
      toast.error("Please select a subject")
      return
    }

    const selectedSubjectObj = subjects.find((s) => s.id === selectedSubject)
    if (!selectedSubjectObj) {
      toast.error("Invalid subject selected")
      return
    }

    const records = Object.entries(attendanceData)
      .filter(([_, status]) => status !== "") // Only include students with a status
      .map(([studentId, status]) => {
        const student = students.find((s) => s.id === studentId)
        if (!student) throw new Error("Student not found")

        return {
          studentId,
          studentName: student.name,
          date: selectedDate,
          subjectId: selectedSubject,
          subjectName: selectedSubjectObj.name,
          status,
        }
      })

    if (records.length === 0) {
      toast.error("Please mark attendance for at least one student")
      return
    }

    try {
      setIsSubmitting(true)
      await markAttendance(records)
      toast.success("Attendance marked successfully")

      // Reset attendance data after submission
      const resetData = {}
      students.forEach((student) => {
        resetData[student.id] = ""
      })
      setAttendanceData(resetData)
    } catch (error) {
      toast.error("Failed to mark attendance")
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleMarkAll = (status) => {
    const newData = {}
    filteredStudents.forEach((student) => {
      newData[student.id] = status
    })
    setAttendanceData((prev) => ({
      ...prev,
      ...newData,
    }))
  }

  const handleExportAttendance = () => {
    if (attendanceRecords.length === 0) {
      toast.error("No attendance records to export")
      return
    }

    // Filter records if a subject is selected
    let recordsToExport = attendanceRecords
    if (selectedSubject) {
      recordsToExport = attendanceRecords.filter((record) => record.subjectId === selectedSubject)
    }

    exportToCSV(recordsToExport)
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h2 className="text-lg font-medium leading-6 text-gray-900 dark:text-white">Teacher Dashboard</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Mark attendance for your class</p>

          <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-2">
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Date
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  id="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="block w-full pl-10 py-2 sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Subject
              </label>
              <select
                id="subject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="">Select a subject</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Search Student
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name"
                  className="block w-full pl-10 py-2 sm:text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => handleMarkAll("present")}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Mark All Present
            </button>
            <button
              type="button"
              onClick={() => handleMarkAll("absent")}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Mark All Absent
            </button>
            <button
              type="button"
              onClick={handleExportAttendance}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:hover:bg-gray-600"
            >
              <Download className="mr-2 h-4 w-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">Student Attendance</h3>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">No students found</div>
          ) : (
            <div className="mt-4">
              <div className="flex flex-col">
                <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                  <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                    <div className="shadow overflow-hidden border-b border-gray-200 dark:border-gray-700 sm:rounded-lg">
                      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                          <tr>
                            <th
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                            >
                              Student
                            </th>
                            <th
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                            >
                              Email
                            </th>
                            <th
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                            >
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                          {filteredStudents.map((student) => (
                            <tr key={student.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900 dark:text-white">{student.name}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-500 dark:text-gray-400">{student.email}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center space-x-4">
                                  <label className="inline-flex items-center">
                                    <input
                                      type="radio"
                                      name={`attendance-${student.id}`}
                                      checked={attendanceData[student.id] === "present"}
                                      onChange={() => handleAttendanceChange(student.id, "present")}
                                      className="form-radio h-4 w-4 text-green-600 transition duration-150 ease-in-out"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Present</span>
                                  </label>
                                  <label className="inline-flex items-center">
                                    <input
                                      type="radio"
                                      name={`attendance-${student.id}`}
                                      checked={attendanceData[student.id] === "absent"}
                                      onChange={() => handleAttendanceChange(student.id, "absent")}
                                      className="form-radio h-4 w-4 text-red-600 transition duration-150 ease-in-out"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Absent</span>
                                  </label>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || loading}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="animate-spin -ml-1 mr-2 h-4 w-4" />
                  Submitting...
                </>
              ) : (
                "Submit Attendance"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard
