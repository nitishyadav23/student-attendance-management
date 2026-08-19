import { useEffect, useMemo, useState } from "react"
import { Calendar, Download, RefreshCw, TrendingUp, AlertTriangle, CheckCircle, Award, Shield, Bookmark } from "react-feather"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { useAuth } from "../Context/Authcontext"
import { useAttendance } from "../Context/AttendanceContext"

const chartColors = {
  present: "#10b981",
  absent: "#f43f5e",
}

const StudentRecords = () => {
  const { user } = useAuth()
  const { subjects, loading, fetchAttendanceByStudent, getAttendanceStats, exportToCSV } = useAttendance()
  const [selectedSubject, setSelectedSubject] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [stats, setStats] = useState({ present: 0, absent: 0, percentage: 0 })

  useEffect(() => {
    const fetchRecords = async () => {
      if (!user) return

      setIsLoading(true)
      try {
        const records = await fetchAttendanceByStudent(user.id)
        setAttendanceRecords(records.sort((a, b) => b.date.localeCompare(a.date)))
        setStats(getAttendanceStats(user.id))
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecords()
  }, [user, fetchAttendanceByStudent, getAttendanceStats])

  const filteredRecords = useMemo(() => {
    return attendanceRecords.filter((record) => {
      const matchesSubject = selectedSubject ? record.subjectId === selectedSubject : true
      const matchesStart = startDate ? record.date >= startDate : true
      const matchesEnd = endDate ? record.date <= endDate : true
      return matchesSubject && matchesStart && matchesEnd
    })
  }, [attendanceRecords, endDate, selectedSubject, startDate])

  const filteredStats = useMemo(() => {
    const present = filteredRecords.filter((record) => record.status === "present").length
    const absent = filteredRecords.filter((record) => record.status === "absent").length
    const total = present + absent
    return {
      present,
      absent,
      percentage: total ? Math.round((present / total) * 100) : 0,
    }
  }, [filteredRecords])

  const chartData = [
    { name: "Present", value: filteredStats.present, color: chartColors.present },
    { name: "Absent", value: filteredStats.absent, color: chartColors.absent },
  ]

  const handleExport = () => {
    if (!filteredRecords.length) return
    exportToCSV(filteredRecords)
  }

  const isLowAttendance = stats.percentage > 0 && stats.percentage < 75

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 3D Glassmorphic Header Banner */}
      <section className="glass-card-3d rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-bold text-teal-600 dark:text-teal-300 border border-teal-500/20">
                <Award className="h-3.5 w-3.5" /> Student Personal Viewpoint Portal
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Shield className="h-3 w-3" /> Credentials Issued by {user?.issuedBy || "School Administration"}
              </span>
            </div>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight">Personal Academic Overview</h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xl">
              Logins managed by <strong>{user?.institution || "EduPlatform Administrative"}</strong>. Track your presence, review history, and export certified records.
            </p>
          </div>

          {/* Stat Pills */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 sm:min-w-[440px]">
            <div className="rounded-2xl bg-emerald-500/10 p-4 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300">
              <p className="text-[10px] font-black uppercase tracking-wider">Present</p>
              <p className="mt-1 text-3xl font-black">{filteredStats.present}</p>
            </div>
            <div className="rounded-2xl bg-rose-500/10 p-4 border border-rose-500/20 text-rose-700 dark:text-rose-300">
              <p className="text-[10px] font-black uppercase tracking-wider">Absent</p>
              <p className="mt-1 text-3xl font-black">{filteredStats.absent}</p>
            </div>
            <div className={`rounded-2xl p-4 border ${isLowAttendance ? "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300" : "bg-teal-500/10 border-teal-500/20 text-teal-700 dark:text-teal-300"}`}>
              <p className="text-[10px] font-black uppercase tracking-wider">Overall Rate</p>
              <p className="mt-1 text-3xl font-black">{stats.percentage}%</p>
            </div>
          </div>
        </div>

        {/* Low Attendance Warning Alert */}
        {isLowAttendance && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-rose-500/10 p-4 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold">
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-500" />
            <span>Attendance Warning: Your overall attendance is below 75%. Please ensure regular class presence.</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-4 pt-6 border-t border-slate-200/60 dark:border-slate-800/60">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Subject</span>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-slate-300/80 bg-white/90 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-950/90 font-medium"
            >
              <option value="">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Start Date</span>
            <div className="relative mt-2">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300/80 bg-white/90 pl-11 pr-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-950/90"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">End Date</span>
            <div className="relative mt-2">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300/80 bg-white/90 pl-11 pr-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-950/90"
              />
            </div>
          </label>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleExport}
              disabled={!filteredRecords.length}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 px-4 text-xs font-bold text-white shadow-md shadow-teal-500/20 transition hover:from-teal-400 hover:to-emerald-500 disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              Export Records CSV
            </button>
          </div>
        </div>
      </section>

      {/* Main Grid: Table & Pie Chart Visualizer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        {/* Attendance Records Table */}
        <section className="glass-card-3d rounded-3xl overflow-hidden">
          <div className="border-b border-slate-200/80 p-6 dark:border-slate-800/80 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold tracking-tight">Attendance Log</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{filteredRecords.length} matching entries found</p>
            </div>
          </div>

          {isLoading || loading ? (
            <div className="grid min-h-72 place-items-center">
              <RefreshCw className="h-8 w-8 animate-spin text-teal-500" />
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="p-12 text-center text-slate-500 dark:text-slate-400 font-bold text-sm">
              No attendance records found matching your filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200/80 dark:divide-slate-800/80">
                <thead className="bg-slate-100/50 dark:bg-slate-950/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Subject Course</th>
                    <th className="px-6 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                  {filteredRecords.map((record) => (
                    <tr key={record.id} className="transition-colors hover:bg-teal-500/5 dark:hover:bg-teal-400/5">
                      <td className="px-6 py-4 text-xs font-bold text-slate-700 dark:text-slate-300">
                        {new Date(record.date).toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
                      </td>
                      <td className="px-6 py-4 text-xs font-extrabold text-slate-900 dark:text-slate-100">{record.subjectName}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                            record.status === "present"
                              ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300 border border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-600 dark:bg-rose-400/20 dark:text-rose-300 border border-rose-500/20"
                          }`}
                        >
                          {record.status === "present" ? <CheckCircle className="h-3 w-3 text-emerald-500" /> : <AlertTriangle className="h-3 w-3 text-rose-500" />}
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 3D Recharts Chart Sidebar */}
        <aside className="glass-card-3d rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold">Visual Breakdown</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Current filter ratio</p>
              </div>
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-teal-500/10 text-teal-500 border border-teal-500/20">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-6 h-60">
              {filteredStats.present + filteredStats.absent === 0 ? (
                <div className="grid h-full place-items-center text-xs font-bold text-slate-500">No Data</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={4}>
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-gradient-to-br from-teal-500/10 to-cyan-500/10 p-5 text-center border border-teal-500/20">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">Filtered Attendance Rate</p>
            <p className="mt-1 text-4xl font-black text-teal-600 dark:text-teal-300">{filteredStats.percentage}%</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default StudentRecords
