import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import {
  Shield,
  Users,
  Key,
  BookOpen,
  PlusCircle,
  CheckCircle,
  Search,
  RefreshCw,
  Bookmark,
  Award,
  UserCheck,
  Briefcase,
  Mail,
  Lock,
  Database,
  Edit,
  Trash2,
  Copy,
  X,
  Check,
  Eye,
} from "react-feather"
import { useAuth } from "../Context/Authcontext"
import { api, getApiErrorMessage } from "../services/api"

export default function AdminDashboard() {
  const { user, provisionUser } = useAuth()
  const [usersList, setUsersList] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [filterRole, setFilterRole] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")

  // Form State for Provisioning
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("teacher")
  const [institution, setInstitution] = useState("EduPlatform Central Academy")
  const [department, setDepartment] = useState("Computer Science & Engineering")
  const [provisioning, setProvisioning] = useState(false)

  // Last Issued Credential state for display & copying
  const [lastIssuedCredential, setLastIssuedCredential] = useState(null)
  const [copied, setCopied] = useState(false)

  // Edit Credential Modal state
  const [editingUser, setEditingUser] = useState(null)
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    role: "teacher",
    institution: "",
    department: "",
    password: "",
  })
  const [isUpdating, setIsUpdating] = useState(false)

  // System statistics
  const [stats, setStats] = useState({
    totalUsers: 0,
    teachers: 0,
    students: 0,
    admins: 0,
    subjects: 0,
  })

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true)
      const { data } = await api.get("/auth/users")
      setUsersList(data)

      const teachers = data.filter((u) => u.role === "teacher").length
      const students = data.filter((u) => u.role === "student").length
      const admins = data.filter((u) => u.role === "admin").length

      setStats((prev) => ({
        ...prev,
        totalUsers: data.length,
        teachers,
        students,
        admins,
      }))
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load platform credentials directory"))
    } finally {
      setLoadingUsers(false)
    }
  }

  const fetchExtraStats = async () => {
    try {
      const { data: subjectData } = await api.get("/subjects")
      setStats((prev) => ({ ...prev, subjects: subjectData.length }))
    } catch {
      // optional statistics fallback
    }
  }

  useEffect(() => {
    fetchUsers()
    fetchExtraStats()
  }, [])

  const handleProvision = async (e) => {
    e.preventDefault()

    if (!name || !email || !password) {
      toast.error("Please fill in name, email, and password")
      return
    }

    try {
      setProvisioning(true)
      const result = await provisionUser({
        name,
        email,
        password,
        role,
        institution,
        department,
        issuedBy: user?.name || "Education Platform Admin",
      })

      // Store created credential for display & copy
      setLastIssuedCredential({
        name,
        email,
        password,
        role,
        institution,
        department,
        issuedAt: new Date().toLocaleTimeString(),
      })

      // Reset form fields
      setName("")
      setEmail("")
      setPassword("")

      fetchUsers()
    } catch {
      // Error handled in AuthContext
    } finally {
      setProvisioning(false)
    }
  }

  const handleCopyCredential = (cred) => {
    const text = `Education Platform Logins:\nRole: ${cred.role}\nName: ${cred.name}\nEmail: ${cred.email}\nPassword: ${cred.password}\nInstitution: ${cred.institution}\nDepartment: ${cred.department}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success("Credentials copied to clipboard!")
    setTimeout(() => setCopied(false), 3000)
  }

  const openEditModal = (targetUser) => {
    setEditingUser(targetUser)
    setEditForm({
      name: targetUser.name || "",
      email: targetUser.email || "",
      role: targetUser.role || "teacher",
      institution: targetUser.institution || "EduPlatform Central Academy",
      department: targetUser.department || "General Academics",
      password: "", // empty unless updating password
    })
  }

  const handleUpdateCredential = async (e) => {
    e.preventDefault()
    if (!editingUser) return

    try {
      setIsUpdating(true)
      const { data } = await api.put(`/auth/users/${editingUser.id}`, editForm)
      toast.success(data.message || "User credentials updated successfully!")
      setEditingUser(null)
      fetchUsers()
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update user credentials"))
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteUser = async (targetUser) => {
    if (window.confirm(`Are you sure you want to revoke and delete credentials for ${targetUser.name} (${targetUser.email})?`)) {
      try {
        const { data } = await api.delete(`/auth/users/${targetUser.id}`)
        toast.info(data.message || "Credential deleted")
        fetchUsers()
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Failed to delete credential"))
      }
    }
  }

  const filteredUsers = usersList.filter((u) => {
    const matchesRole = filterRole === "all" || u.role === filterRole
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.institution && u.institution.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesRole && matchesSearch
  })

  return (
    <div className="space-y-8 py-4">
      {/* Platform Administrative Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-teal-950 to-slate-950 p-8 text-white shadow-2xl border border-teal-500/20">
        <div className="absolute -right-16 -top-16 h-80 w-80 rounded-full bg-teal-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 h-80 w-80 rounded-full bg-emerald-500/10 blur-[100px] pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/20 px-3.5 py-1 text-xs font-bold text-teal-200 backdrop-blur-md">
                <Shield className="h-3.5 w-3.5 text-teal-400" /> Administrative Authority Portal
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 backdrop-blur-md">
                <CheckCircle className="h-3.5 w-3.5" /> Credential Authority Active
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Education Platform Administrative Panel
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Create, view, update, and manage teacher & student credentials. Provide login access across school departments and coaching institutes.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400">
              <span className="flex items-center gap-1.5">
                <Bookmark className="h-4 w-4 text-teal-400" /> {user?.institution || "EduPlatform Central Administrative"}
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="h-4 w-4 text-emerald-400" /> {user?.department || "Executive Academic Directorate"}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              onClick={() => {
                fetchUsers()
                fetchExtraStats()
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-teal-500/30 bg-teal-500/10 px-4 py-2.5 text-xs font-bold text-teal-200 transition hover:bg-teal-500/20 active:scale-95"
            >
              <RefreshCw className={`h-4 w-4 ${loadingUsers ? "animate-spin" : ""}`} /> Refresh Directory
            </button>
          </div>
        </div>
      </section>

      {/* Newly Issued Credential Preview Banner */}
      {lastIssuedCredential && (
        <section className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-950 p-6 text-white shadow-xl backdrop-blur-xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Key className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-emerald-300 border border-emerald-500/30">
                    Credential Created & Ready
                  </span>
                  <span className="text-[11px] text-slate-400">Issued at {lastIssuedCredential.issuedAt}</span>
                </div>
                <h3 className="mt-1 text-lg font-extrabold text-white">
                  {lastIssuedCredential.name} ({lastIssuedCredential.role.toUpperCase()})
                </h3>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-300">
                  <p><strong>Email:</strong> <span className="text-teal-300 font-mono">{lastIssuedCredential.email}</span></p>
                  <p><strong>Password:</strong> <span className="text-emerald-300 font-mono">{lastIssuedCredential.password}</span></p>
                  <p><strong>Institution:</strong> {lastIssuedCredential.institution}</p>
                  <p><strong>Dept:</strong> {lastIssuedCredential.department}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopyCredential(lastIssuedCredential)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-95"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy Credential Details"}
              </button>
              <button
                type="button"
                onClick={() => setLastIssuedCredential(null)}
                className="grid h-8 w-8 place-items-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Platform Statistics Overview Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Total Credentials Issued",
            value: stats.totalUsers,
            sub: "Active System Accounts",
            icon: Users,
            color: "from-teal-500 to-emerald-600",
            textColor: "text-teal-500 dark:text-teal-400",
          },
          {
            title: "Teacher Accounts",
            value: stats.teachers,
            sub: "Faculty Logins Provisioned",
            icon: Briefcase,
            color: "from-cyan-500 to-blue-600",
            textColor: "text-cyan-500 dark:text-cyan-400",
          },
          {
            title: "Student Accounts",
            value: stats.students,
            sub: "Learner Portals Enabled",
            icon: UserCheck,
            color: "from-emerald-500 to-green-600",
            textColor: "text-emerald-500 dark:text-emerald-400",
          },
          {
            title: "Managed Courses",
            value: stats.subjects,
            sub: "Active Academic Subjects",
            icon: BookOpen,
            color: "from-amber-500 to-orange-600",
            textColor: "text-amber-500 dark:text-amber-400",
          },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-teal-500/40 dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.title}
                </span>
                <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${card.color} text-white shadow-md`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">{card.value}</p>
              <p className={`mt-1 text-xs font-semibold ${card.textColor}`}>{card.sub}</p>
            </div>
          )
        })}
      </section>

      {/* Main Grid: Provision Form & Users Directory */}
      <section className="grid gap-8 lg:grid-cols-[420px_1fr]">
        {/* Provision New Credentials Form */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900/90 h-fit">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Issue New User Credentials</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grant login access to a new Teacher or Student
              </p>
            </div>
          </div>

          <form onSubmit={handleProvision} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Account Target Role
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole("teacher")}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition border ${
                    role === "teacher"
                      ? "bg-teal-500 text-white border-teal-500 shadow-md shadow-teal-500/20"
                      : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                  }`}
                >
                  <Briefcase className="h-4 w-4" /> Teacher
                </button>
                <button
                  type="button"
                  onClick={() => setRole("student")}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition border ${
                    role === "student"
                      ? "bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/20"
                      : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                  }`}
                >
                  <UserCheck className="h-4 w-4" /> Student
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Samuel Green / Alex Rivera"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Official Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="samuel.green@institution.edu"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Assign Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password123"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Institution / School Name
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="St. Mark Academy / City Coaching Institute"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Academic Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Computer Science & Engineering"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={provisioning}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 font-bold text-white shadow-lg shadow-teal-500/20 transition hover:from-teal-400 hover:to-emerald-500 active:scale-98 disabled:opacity-60 text-sm"
            >
              <Key className="h-4 w-4" />
              {provisioning ? "Authorizing Account..." : `Issue ${role === "teacher" ? "Teacher" : "Student"} Credentials`}
            </button>
          </form>
        </div>

        {/* Credentials & Users Directory Table */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="h-5 w-5 text-teal-500" /> Issued Platform Credentials
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                View, update, or revoke login credentials for all accounts
              </p>
            </div>

            {/* Role Filter & Search */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search user or email..."
                  className="h-9 w-44 rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {["all", "teacher", "student", "admin"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setFilterRole(r)}
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-bold capitalize transition ${
                      filterRole === r
                        ? "bg-white text-teal-600 shadow-sm dark:bg-slate-900 dark:text-teal-300"
                        : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Directory List */}
          <div className="mt-4 overflow-x-auto">
            {loadingUsers ? (
              <div className="flex h-64 items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-teal-500" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <Users className="h-10 w-10 text-slate-400" />
                <p className="mt-2 text-sm font-bold text-slate-600 dark:text-slate-400">
                  No credentials found matching filter
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-3 px-3">User & Email</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Institution & Dept</th>
                    <th className="py-3 px-3">Auth Issuer</th>
                    <th className="py-3 px-3 text-right">Manage Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-teal-500/10 font-bold text-teal-600 dark:bg-teal-400/20 dark:text-teal-300">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                            u.role === "admin"
                              ? "bg-purple-500/10 text-purple-600 border border-purple-500/20 dark:text-purple-400"
                              : u.role === "teacher"
                              ? "bg-teal-500/10 text-teal-600 border border-teal-500/20 dark:text-teal-300"
                              : "bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 dark:text-cyan-300"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <p className="font-medium text-slate-800 dark:text-slate-200">{u.institution}</p>
                        <p className="text-[10px] text-slate-400">{u.department}</p>
                      </td>

                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                          <CheckCircle className="h-3 w-3 text-emerald-500" /> {u.issuedBy}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-500/10 px-2.5 py-1 text-[11px] font-bold text-teal-600 hover:bg-teal-500/20 dark:text-teal-300 border border-teal-500/20"
                            title="Edit Credential Details"
                          >
                            <Edit className="h-3.5 w-3.5" /> Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-500/20 dark:text-rose-400 border border-rose-500/20"
                            title="Revoke & Delete Credential"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Revoke
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>

      {/* Edit Credential Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-300 border border-teal-500/20">
                  <Edit className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Update User Credentials</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Modify profile details or assign a new password for {editingUser.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="grid h-8 w-8 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateCredential} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Target Role
                  </label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="teacher">Teacher</option>
                    <option value="student">Student</option>
                    <option value="admin">Platform Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    New Password (Optional)
                  </label>
                  <input
                    type="password"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    placeholder="Leave blank to keep same"
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Institution Name
                </label>
                <input
                  type="text"
                  value={editForm.institution}
                  onChange={(e) => setEditForm({ ...editForm, institution: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Academic Department
                </label>
                <input
                  type="text"
                  value={editForm.department}
                  onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="h-10 rounded-xl px-4 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 text-xs font-bold text-white shadow-md hover:bg-teal-400 active:scale-95 disabled:opacity-60"
                >
                  {isUpdating ? "Saving Changes..." : "Save Credential Updates"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
