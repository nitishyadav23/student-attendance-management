import { useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"
import { Calendar, CheckCircle, Download, Plus, RefreshCw, Search, Trash2, UserCheck, UserX, BookOpen, Users, AlertCircle, Shield, Bookmark } from "react-feather"
import { useAttendance } from "../Context/AttendanceContext"
import { useAuth } from "../Context/Authcontext"

const TeacherDashboard = () => {
  const { user } = useAuth()
  const {
    students,
    subjects,
    loading,
    markAttendance,
    addStudent,
    deleteStudent,
    addSubject,
    deleteSubject,
    exportToCSV,
    attendanceRecords,
  } = useAttendance()

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [selectedSubject, setSelectedSubject] = useState("")
  const [attendanceData, setAttendanceData] = useState({})
  const [searchTerm, setSearchTerm] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Forms state
  const [studentForm, setStudentForm] = useState({ name: "", email: "" })
  const [subjectForm, setSubjectForm] = useState({ name: "" })
  const [isAddingStudent, setIsAddingStudent] = useState(false)
  const [isAddingSubject, setIsAddingSubject] = useState(false)

  useEffect(() => {
    const initialData = {}
    students.forEach((student) => {
      initialData[student.id] = ""
    })
    setAttendanceData(initialData)
  }, [students])

  const filteredStudents = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) return students
    return students.filter(
      (student) => student.name.toLowerCase().includes(term) || student.email.toLowerCase().includes(term),
    )
  }, [searchTerm, students])

  const counts = useMemo(() => {
    const values = Object.values(attendanceData)
    const present = values.filter((status) => status === "present").length
    const absent = values.filter((status) => status === "absent").length
    const pending = students.length - values.filter(Boolean).length
    const rate = students.length > 0 ? Math.round((present / (present + absent || 1)) * 100) : 0
    return { present, absent, pending, rate }
  }, [attendanceData, students.length])

  const selectedSubjectName = subjects.find((subject) => subject.id === selectedSubject)?.name

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceData((prev) => ({ ...prev, [studentId]: status }))
  }

  const handleMarkAll = (status) => {
    const newData = {}
    filteredStudents.forEach((student) => {
      newData[student.id] = status
    })
    setAttendanceData((prev) => ({ ...prev, ...newData }))
  }

  const handleSubmit = async () => {
    if (!selectedSubject) {
      toast.error("Please select a subject first")
      return
    }

    const records = Object.entries(attendanceData)
      .filter(([, status]) => status)
      .map(([studentId, status]) => {
        const student = students.find((item) => item.id === studentId)
        return {
          studentId,
          studentName: student.name,
          date: selectedDate,
          subjectId: selectedSubject,
          subjectName: selectedSubjectName,
          status,
        }
      })

    if (!records.length) {
      toast.error("Please mark attendance for at least one student")
      return
    }

    try {
      setIsSubmitting(true)
      await markAttendance(records)
      const resetData = {}
      students.forEach((student) => {
        resetData[student.id] = ""
      })
      setAttendanceData(resetData)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleExportAttendance = () => {
    const recordsToExport = selectedSubject
      ? attendanceRecords.filter((record) => record.subjectId === selectedSubject)
      : attendanceRecords

    if (!recordsToExport.length) {
      toast.error("No attendance records available to export")
      return
    }

    exportToCSV(recordsToExport)
  }

  const handleAddStudent = async (event) => {
    event.preventDefault()

    if (!studentForm.name.trim() || !studentForm.email.trim()) {
      toast.error("Please enter student name and email")
      return
    }

    try {
      setIsAddingStudent(true)
      await addStudent(studentForm)
      setStudentForm({ name: "", email: "" })
    } finally {
      setIsAddingStudent(false)
    }
  }

  const handleAddSubject = async (event) => {
    event.preventDefault()

    if (!subjectForm.name.trim()) {
      toast.error("Please enter subject name")
      return
    }

    try {
      setIsAddingSubject(true)
      const created = await addSubject(subjectForm.name)
      if (created) {
        setSelectedSubject(created.id)
      }
      setSubjectForm({ name: "" })
    } finally {
      setIsAddingSubject(false)
    }
  }

  const handleDeleteStudent = async (studentId, studentName) => {
    if (window.confirm(`Remove ${studentName} from roster?`)) {
      await deleteStudent(studentId)
    }
  }

  const handleDeleteSubject = async (subjectId, subjectName) => {
    if (window.confirm(`Remove subject "${subjectName}"?`)) {
      await deleteSubject(subjectId)
      if (selectedSubject === subjectId) {
        setSelectedSubject("")
      }
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 3D Glassmorphic Overview Header */}
      <section className="glass-card-3d rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-bold text-teal-600 dark:text-teal-300 border border-teal-500/20">
                <Users className="h-3.5 w-3.5" /> Classroom Command Center
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Shield className="h-3 w-3" /> Credentials Issued by {user?.issuedBy || "EduPlatform Administrative"}
              </span>
            </div>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight">Teacher Attendance Dashboard</h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xl">
              Operated by <strong>{user?.institution || "EduPlatform Central Academy"}</strong> ({user?.department || "Faculty Dept"}). Select date & subject to mark student attendance.
            </p>
          </div>

          {/* 3D Stat Cards */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 sm:min-w-[440px]">
            <div className="group relative rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 p-4 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 transition-all hover:scale-105">
              <p className="text-[10px] font-black uppercase tracking-wider">Present</p>
              <p className="mt-1 text-3xl font-black">{counts.present}</p>
              <div className="mt-1 h-1 w-full rounded-full bg-emerald-500/20">
                <div
                  className="h-1 rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${students.length ? (counts.present / students.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="group relative rounded-2xl bg-gradient-to-br from-rose-500/10 to-red-500/5 p-4 border border-rose-500/20 text-rose-700 dark:text-rose-300 transition-all hover:scale-105">
              <p className="text-[10px] font-black uppercase tracking-wider">Absent</p>
              <p className="mt-1 text-3xl font-black">{counts.absent}</p>
              <div className="mt-1 h-1 w-full rounded-full bg-rose-500/20">
                <div
                  className="h-1 rounded-full bg-rose-500 transition-all duration-500"
                  style={{ width: `${students.length ? (counts.absent / students.length) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="group relative rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 p-4 border border-amber-500/20 text-amber-700 dark:text-amber-300 transition-all hover:scale-105">
              <p className="text-[10px] font-black uppercase tracking-wider">Pending</p>
              <p className="mt-1 text-3xl font-black">{counts.pending}</p>
              <div className="mt-1 h-1 w-full rounded-full bg-amber-500/20">
                <div
                  className="h-1 rounded-full bg-amber-500 transition-all duration-500"
                  style={{ width: `${students.length ? (counts.pending / students.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 pt-6 border-t border-slate-200/60 dark:border-slate-800/60">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Date</span>
            <div className="relative mt-2">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300/80 bg-white/90 pl-11 pr-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-950/90"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Subject</span>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-slate-300/80 bg-white/90 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-950/90 font-medium"
            >
              <option value="">Choose a subject ({subjects.length} available)</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Search Roster</span>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Student name or email..."
                className="h-11 w-full rounded-xl border border-slate-300/80 bg-white/90 pl-11 pr-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-950/90"
              />
            </div>
          </label>
        </div>

        {/* Action Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => handleMarkAll("present")}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition hover:bg-emerald-500 active:scale-95"
            >
              <UserCheck className="h-4 w-4" />
              Mark Filtered Present
            </button>
            <button
              type="button"
              onClick={() => handleMarkAll("absent")}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-bold text-white shadow-md shadow-rose-500/20 transition hover:bg-rose-500 active:scale-95"
            >
              <UserX className="h-4 w-4" />
              Mark Filtered Absent
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportAttendance}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300/80 bg-white/80 px-3.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-teal-400 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300"
          >
            <Download className="h-4 w-4 text-teal-500" />
            Export CSV
          </button>
        </div>
      </section>

      {/* Forms Grid: Add Student & Add Subject */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Add Student Card */}
        <section className="glass-card-3d rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-teal-500/10 text-teal-500 border border-teal-500/20">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Add New Student</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Expand your class roster</p>
            </div>
          </div>

          <form className="mt-5 space-y-4" onSubmit={handleAddStudent}>
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Full Name</span>
              <input
                type="text"
                value={studentForm.name}
                onChange={(e) => setStudentForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Rahul Deshmukh"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-300/80 bg-white/80 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-950/80"
              />
            </div>
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Email Address</span>
              <input
                type="email"
                value={studentForm.email}
                onChange={(e) => setStudentForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="e.g. rahul@example.com"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-300/80 bg-white/80 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-950/80"
              />
            </div>
            <button
              type="submit"
              disabled={isAddingStudent}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 px-4 text-xs font-bold text-white shadow-md shadow-teal-500/20 transition hover:from-teal-400 hover:to-emerald-500 active:scale-98 disabled:opacity-60"
            >
              {isAddingStudent ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {isAddingStudent ? "Adding Student..." : "Add Student to Roster"}
            </button>
          </form>
        </section>

        {/* Add Subject Card */}
        <section className="glass-card-3d rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Add New Subject</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Manage curriculum courses</p>
            </div>
          </div>

          <form className="mt-5 space-y-4" onSubmit={handleAddSubject}>
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Course / Subject Name</span>
              <input
                type="text"
                value={subjectForm.name}
                onChange={(e) => setSubjectForm({ name: e.target.value })}
                placeholder="e.g. Cloud Computing & DevOps"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-300/80 bg-white/80 px-3.5 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-800 dark:bg-slate-950/80"
              />
            </div>
            <button
              type="submit"
              disabled={isAddingSubject}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 px-4 text-xs font-bold text-white shadow-md shadow-cyan-500/20 transition hover:from-cyan-400 hover:to-teal-500 active:scale-98 disabled:opacity-60"
            >
              {isAddingSubject ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {isAddingSubject ? "Adding Subject..." : "Add Subject Course"}
            </button>

            {/* Existing Subjects Tag Cloud */}
            <div className="mt-2 pt-3 border-t border-slate-200/60 dark:border-slate-800/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Active Subjects</span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {subjects.map((sub) => (
                  <span
                    key={sub.id}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800/80 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50"
                  >
                    {sub.name}
                    <button
                      type="button"
                      onClick={() => handleDeleteSubject(sub.id, sub.name)}
                      className="text-slate-400 hover:text-rose-500"
                      title={`Remove ${sub.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </form>
        </section>
      </div>

      {/* Main Roster Table */}
      <section className="glass-card-3d rounded-3xl overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200/80 p-6 dark:border-slate-800/80 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight">Student Roster ({filteredStudents.length})</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Mark status for each student and save changes to MongoDB</p>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 px-6 text-sm font-bold text-white shadow-lg shadow-teal-500/25 transition hover:from-teal-400 hover:to-emerald-500 active:scale-98 disabled:opacity-60"
          >
            {isSubmitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
            {isSubmitting ? "Saving Attendance..." : "Save Attendance to Database"}
          </button>
        </div>

        {loading ? (
          <div className="grid min-h-72 place-items-center">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="h-8 w-8 animate-spin text-teal-500" />
              <p className="text-xs font-bold text-slate-500">Loading student roster from API...</p>
            </div>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            <AlertCircle className="mx-auto h-8 w-8 text-amber-500/80 mb-2" />
            <p className="font-bold text-base">No students match your criteria.</p>
            <p className="text-xs mt-1">Try clearing your search term or add a new student above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/80 dark:divide-slate-800/80">
              <thead className="bg-slate-100/50 dark:bg-slate-950/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Student Name</th>
                  <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Email Address</th>
                  <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Attendance Status</th>
                  <th className="px-6 py-4 text-right text-xs font-extrabold uppercase tracking-wider text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="transition-colors hover:bg-teal-500/5 dark:hover:bg-teal-400/5">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-teal-500/20 to-emerald-500/20 text-sm font-black text-teal-700 dark:text-teal-300 border border-teal-500/20">
                          {student.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </div>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{student.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-500 dark:text-slate-400">{student.email}</td>
                    <td className="px-6 py-4">
                      <div className="inline-flex rounded-xl bg-slate-100/80 p-1 backdrop-blur dark:bg-slate-950/80 border border-slate-200/50 dark:border-slate-800/50">
                        {["present", "absent"].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => handleAttendanceChange(student.id, status)}
                            className={`h-8 rounded-lg px-4 text-xs font-bold capitalize transition-all duration-200 ${
                              attendanceData[student.id] === status
                                ? status === "present"
                                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                                  : "bg-rose-600 text-white shadow-md shadow-rose-500/20"
                                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteStudent(student.id, student.name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
                        title={`Remove ${student.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default TeacherDashboard
