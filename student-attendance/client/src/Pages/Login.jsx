import { useState, useEffect } from "react"
import { Navigate } from "react-router-dom"
import { toast } from "react-toastify"
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  Zap,
  ArrowRight,
  Bookmark,
  UserCheck,
  Briefcase,
  Key,
  Sun,
  Moon,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Copy,
  Check,
  X,
  Activity,
  Award,
  Layers,
  Cpu,
  Database,
  Star,
} from "react-feather"
import { useAuth } from "../Context/Authcontext"
import { useTheme } from "../Context/ThemeContext"
import { api } from "../services/api"

const portalConfigs = [
  {
    id: "admin",
    roleLabel: "Platform Admin",
    shortcutKey: "Alt + 1",
    tagline: "Executive Academic & Infrastructure Administration",
    email: "admin@example.com",
    password: "password",
    desc: "Issue & manage credentials, oversee teachers, students & system audit logs.",
    icon: Shield,
    accentColor: "purple",
    gradient: "from-purple-600 via-indigo-600 to-purple-800",
    activeBorder: "border-purple-500/50 shadow-purple-500/25",
    badgeBg: "bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/30",
    pillBg: "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500",
    glowClass: "glow-purple",
    heroTitle: "Executive Platform Control & Administration",
    heroDesc: "Centralized governance portal for institutional authority. Provision faculty accounts, audit student enrollment, and monitor academic metrics across departments.",
    capabilities: [
      { title: "Credential Provisioning", desc: "Issue teacher & student credentials with role grants" },
      { title: "Institutional Oversight", desc: "Manage classes, departments & attendance rules" },
      { title: "Security & Auditing", desc: "Bcrypt hash encryption & JWT auth session tracking" },
    ],
  },
  {
    id: "teacher",
    roleLabel: "Teacher Portal",
    shortcutKey: "Alt + 2",
    tagline: "Faculty Classroom & Attendance Command Center",
    email: "teacher@example.com",
    password: "password",
    desc: "Mark daily class attendance, track subject metrics & export official reports.",
    icon: Briefcase,
    accentColor: "teal",
    gradient: "from-teal-500 via-emerald-600 to-teal-700",
    activeBorder: "border-teal-500/50 shadow-teal-500/25",
    badgeBg: "bg-teal-500/10 text-teal-600 dark:text-teal-300 border-teal-500/30",
    pillBg: "bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500",
    glowClass: "glow-teal",
    heroTitle: "Faculty Classroom & Attendance Suite",
    heroDesc: "Streamlined dashboard for educators. Record student attendance in seconds, manage course subjects, analyze trends, and export class reports effortless.",
    capabilities: [
      { title: "Instant Attendance", desc: "1-Tap student roll call & attendance marking" },
      { title: "Subject Analytics", desc: "View class statistics, averages & flags" },
      { title: "Export Reports", desc: "Generate downloadable PDF/CSV attendance rosters" },
    ],
  },
  {
    id: "student",
    roleLabel: "Student View",
    shortcutKey: "Alt + 3",
    tagline: "Personal Learner Attendance & Performance Record",
    email: "student@example.com",
    password: "password",
    desc: "View personal percentage breakdown, course breakdown & monthly logs.",
    icon: UserCheck,
    accentColor: "cyan",
    gradient: "from-cyan-500 via-blue-600 to-cyan-700",
    activeBorder: "border-cyan-500/50 shadow-cyan-500/25",
    badgeBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border-cyan-500/30",
    pillBg: "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500",
    glowClass: "glow-cyan",
    heroTitle: "Personal Student Performance & Records",
    heroDesc: "Transparent learner portal for tracking attendance performance. Monitor your overall percentage, review subject breakdown, and stay updated.",
    capabilities: [
      { title: "Attendance Percentage", desc: "Live percentage meter with threshold status" },
      { title: "Subject Breakdown", desc: "Detailed breakdown per course & faculty" },
      { title: "Historical Records", desc: "Searchable log of present & absent dates" },
    ],
  },
]

const Login = () => {
  const savedEmail = localStorage.getItem("remembered_email") || "admin@example.com"
  const [email, setEmail] = useState(savedEmail)
  const [password, setPassword] = useState("password")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(!!localStorage.getItem("remembered_email"))
  const [selectedPortal, setSelectedPortal] = useState("admin")
  const [capsLockActive, setCapsLockActive] = useState(false)
  const [copiedField, setCopiedField] = useState(null)
  const [showHelpModal, setShowHelpModal] = useState(false)
  const [apiStatus, setApiStatus] = useState({ online: true, checking: true, message: "Checking server..." })

  const { login, loading, isAuthenticated, user } = useAuth()
  const { theme, toggleTheme } = useTheme()

  // Redirect authenticated user
  if (isAuthenticated) {
    if (user.role === "admin") return <Navigate to="/admin" replace />
    if (user.role === "teacher") return <Navigate to="/dashboard" replace />
    return <Navigate to="/records" replace />
  }

  const activePortal = portalConfigs.find((p) => p.id === selectedPortal) || portalConfigs[0]

  // Check API health on mount
  useEffect(() => {
    let isMounted = true
    const checkServer = async () => {
      try {
        const res = await api.get("/health")
        if (isMounted) {
          setApiStatus({
            online: res.data.status === "ok",
            checking: false,
            message: res.data.message || "Server connected",
          })
        }
      } catch (err) {
        if (isMounted) {
          setApiStatus({
            online: false,
            checking: false,
            message: "Server offline / connecting...",
          })
        }
      }
    }
    checkServer()
    return () => {
      isMounted = false
    }
  }, [])

  // Keyboard shortcut listener (Alt+1, Alt+2, Alt+3)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.altKey && e.key === "1") {
        e.preventDefault()
        handlePortalSwitch(portalConfigs[0])
      } else if (e.altKey && e.key === "2") {
        e.preventDefault()
        handlePortalSwitch(portalConfigs[1])
      } else if (e.altKey && e.key === "3") {
        e.preventDefault()
        handlePortalSwitch(portalConfigs[2])
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const handlePortalSwitch = (portal) => {
    setSelectedPortal(portal.id)
    setEmail(portal.email)
    setPassword(portal.password)
    toast.info(`Switched to ${portal.roleLabel} Portal (Credentials filled)`)
  }

  const handleQuickDemoLogin = async (portal) => {
    setSelectedPortal(portal.id)
    setEmail(portal.email)
    setPassword(portal.password)
    toast.info(`Initiating Instant Demo Login as ${portal.roleLabel}...`)
    await login(portal.email, portal.password)
  }

  const handleCopyCredentials = (text, fieldName) => {
    navigator.clipboard.writeText(text)
    setCopiedField(fieldName)
    toast.success(`Copied ${fieldName} to clipboard!`)
    setTimeout(() => setCopiedField(null), 2000)
  }

  const handleKeyUpPassword = (e) => {
    setCapsLockActive(e.getModifierState && e.getModifierState("CapsLock"))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email.trim() || !password) {
      toast.error("Please enter both email and password")
      return
    }

    if (rememberMe) {
      localStorage.setItem("remembered_email", email.trim())
    } else {
      localStorage.removeItem("remembered_email")
    }

    await login(email.trim(), password)
  }

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-teal-500 selection:text-white transition-colors duration-300 dark:bg-slate-950/50 dark:text-slate-100 flex flex-col justify-between relative z-10 font-sans">
      {/* Top Navigation Bar */}
      <header className="relative z-20 flex items-center justify-between border-b border-slate-200/80 bg-white/80 px-6 py-4 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-teal-400 via-teal-500 to-emerald-600 text-lg font-black text-white shadow-lg shadow-teal-500/20 border border-white/20">
            SA
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">Student Attendance Platform</h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 dark:text-teal-300">
                <Star className="h-3 w-3 text-teal-500 dark:text-teal-400" /> Enterprise v2.5
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">Institutional Governance & Role Authentication</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Real-time Server Health Status Pill */}
          <div
            className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md transition-all ${
              apiStatus.online
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
            }`}
            title="Live connection status with attendance API server"
          >
            <span className={`h-2 w-2 rounded-full ${apiStatus.online ? "bg-emerald-500 animate-ping" : "bg-amber-500"}`} />
            <span className="hidden md:inline">{apiStatus.online ? "API Server Online" : "Server Connecting..."}</span>
          </div>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-600 transition-all shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:text-white"
            aria-label="Toggle Dark/Light Mode"
            title="Toggle App Theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-teal-600" />}
          </button>
        </div>
      </header>

      {/* Main Split-Screen Container */}
      <main className="relative z-10 grid flex-1 lg:grid-cols-[1.2fr_500px]">
        {/* Left Side: 3D Interactive Hero & Capability Preview Showcase */}
        <section className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between p-12">
          {/* Ambient Glow Orbs */}
          <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-purple-600/10 blur-[130px] pointer-events-none animate-pulse-glow" />
          <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-teal-500/10 blur-[130px] pointer-events-none animate-pulse-glow" />

          {/* Persona Header & Tagline */}
          <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-bold text-teal-800 dark:text-teal-300 backdrop-blur-md">
              <Zap className="h-3.5 w-3.5 text-teal-500 dark:text-teal-400" /> Multi-Persona Attendance Suite
            </div>

            <h2 className="mt-4 text-4xl xl:text-5xl font-black tracking-tight leading-tight text-slate-900 dark:text-white">
              {activePortal.heroTitle}
            </h2>

            <p className="mt-4 text-sm xl:text-base leading-relaxed text-slate-600 dark:text-slate-300">{activePortal.heroDesc}</p>
          </div>

          {/* Interactive Live Capability Showcase Box */}
          <div className="relative z-10 my-8">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              Active Role Capabilities Preview: <span className="text-teal-600 dark:text-teal-300">({activePortal.roleLabel})</span>
            </p>

            <div className="grid grid-cols-3 gap-3">
              {activePortal.capabilities.map((cap, idx) => (
                <div
                  key={idx}
                  className="group rounded-2xl border border-slate-200/90 bg-white/80 p-4 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/40 hover:bg-white shadow-md dark:border-slate-800/80 dark:bg-slate-900/60 dark:hover:bg-slate-900/90 dark:shadow-lg"
                >
                  <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 mb-2">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-xs font-extrabold text-slate-900 group-hover:text-teal-600 transition-colors dark:text-white dark:group-hover:text-teal-300">
                      {cap.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal">{cap.desc}</p>
                </div>
              ))}
            </div>

            {/* Quick Credentials Info Box */}
            <div className="mt-6 rounded-2xl border border-slate-200/90 bg-white/90 p-4 backdrop-blur-md flex items-center justify-between shadow-sm dark:border-slate-800/80 dark:bg-slate-900/40">
              <div className="flex items-center gap-3">
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${activePortal.badgeBg}`}>
                  <activePortal.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{activePortal.roleLabel} Demo Credentials</p>
                  <p className="font-mono text-xs text-teal-700 dark:text-teal-300">{activePortal.email} • {activePortal.password}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyCredentials(activePortal.email, "email")}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 hover:text-slate-900 transition dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:text-white"
                  title="Copy email"
                >
                  {copiedField === "email" ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Email
                </button>
              </div>
            </div>
          </div>

          {/* Trust Footer */}
          <div className="relative z-10 flex items-center justify-between border-t border-slate-200/80 pt-4 text-xs text-slate-600 dark:border-slate-800/80 dark:text-slate-400">
            <p className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" /> Standardized Education Attendance Protocol
            </p>
            <span className="font-mono text-slate-500 text-[11px]">BCrypt • JWT Session Token</span>
          </div>
        </section>

        {/* Right Side: Login Form Panel */}
        <section className="relative z-10 flex min-h-full items-center justify-center p-6 bg-slate-100/70 backdrop-blur-2xl border-l border-slate-200/80 dark:bg-slate-900/60 dark:border-slate-800/60">
          <div className="w-full max-w-md">
            {/* Mobile Header Branding */}
            <div className="mb-6 lg:hidden">
              <div className="flex items-center gap-3 mb-2">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 text-lg font-bold text-white shadow-lg">
                  SA
                </div>
                <div>
                  <h1 className="text-xl font-black text-slate-900 dark:text-white">Education Platform</h1>
                  <p className="text-xs text-teal-600 dark:text-teal-400 flex items-center gap-1">
                    <CheckCircle className="h-3.5 w-3.5" /> Institutional Portal Sign In
                  </p>
                </div>
              </div>
            </div>

            {/* Main Glassmorphic Card Container */}
            <div className={`glass-card-3d rounded-3xl p-6 sm:p-8 border border-slate-200/90 bg-white/95 text-slate-900 shadow-2xl transition-all duration-300 dark:border-white/10 dark:bg-slate-900/90 dark:text-white ${activePortal.glowClass}`}>
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${activePortal.badgeBg}`}>
                  <Bookmark className="h-3.5 w-3.5" /> {activePortal.roleLabel} Portal
                </span>

                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-teal-600 transition-colors dark:text-slate-400 dark:hover:text-teal-400"
                >
                  <HelpCircle className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Need Help?
                </button>
              </div>

              {/* Dynamic Styled Heading */}
              <div className="mt-4">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                  Sign In to{" "}
                  <span className="bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 bg-clip-text text-transparent dark:from-teal-300 dark:via-emerald-400 dark:to-cyan-300">
                    {activePortal.roleLabel}
                  </span>
                </h2>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Select your target portal below or enter official credentials issued by your platform administrator.
                </p>
              </div>

              {/* HIGH-END PORTAL ROLE TAB SELECTOR */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Switch Access Role:
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Use hotkeys Alt+1..3</span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100/90 p-1.5 border border-slate-200 shadow-inner dark:bg-slate-950/80 dark:border-slate-800">
                  {portalConfigs.map((portal) => {
                    const Icon = portal.icon
                    const isSelected = selectedPortal === portal.id
                    return (
                      <button
                        key={portal.id}
                        type="button"
                        onClick={() => handlePortalSwitch(portal)}
                        className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1.5 text-xs font-bold transition-all duration-300 border ${
                          isSelected
                            ? `${portal.pillBg} text-white ${portal.activeBorder} shadow-lg scale-102 z-10`
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-900/60 dark:text-slate-400 dark:border-transparent dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        <Icon className={`h-4 w-4 transition-transform ${isSelected ? "scale-110 text-white" : ""}`} />
                        <span className="text-[11px] font-extrabold truncate w-full text-center">{portal.roleLabel}</span>
                        <span className="text-[9px] font-mono opacity-60 hidden sm:inline">{portal.shortcutKey}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Role Context Bar */}
                <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50/90 p-3 backdrop-blur-md flex items-center gap-2.5 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className={`grid h-7 w-7 place-items-center rounded-lg ${activePortal.pillBg} text-white shadow-sm shrink-0`}>
                    <Key className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                    <span className="font-bold text-slate-900 dark:text-white">{activePortal.tagline}:</span> {activePortal.desc}
                  </p>
                </div>
              </div>

              {/* Login Form */}
              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                {/* Email Field */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Official Email Address
                    </label>
                    {email && isEmailValid && (
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                        <Check className="h-3 w-3" /> Valid format
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter official email..."
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-9 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 font-sans dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-white dark:placeholder-slate-500"
                    />
                    {email && (
                      <button
                        type="button"
                        onClick={() => setEmail("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                        title="Clear email"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowHelpModal(true)}
                      className="text-[11px] font-semibold text-teal-600 hover:underline dark:text-teal-400"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onKeyUp={handleKeyUpPassword}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter account password..."
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-11 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 font-mono dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-white dark:placeholder-slate-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((val) => !val)}
                      className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Caps Lock Alert Banner */}
                  {capsLockActive && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2 dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/30">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>Caps Lock is ON</span>
                    </div>
                  )}
                </div>

                {/* Form Options Row */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 bg-white text-teal-600 focus:ring-teal-500/30 cursor-pointer dark:border-slate-700 dark:bg-slate-950"
                    />
                    Remember my email
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`shimmer-btn group relative mt-2 inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl ${activePortal.pillBg} px-6 text-sm font-bold text-white shadow-lg shadow-teal-500/10 transition-all duration-300 active:scale-98 disabled:opacity-60 cursor-pointer`}
                >
                  <span>{loading ? "Authenticating securely..." : `Sign In as ${activePortal.roleLabel}`}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </form>

              {/* 1-CLICK INSTANT DEMO LOGIN BAR */}
              <div className="mt-6 border-t border-slate-200/90 pt-5 dark:border-slate-800/80">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-center mb-3">
                  ⚡ 1-Click Instant Demo Login:
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {portalConfigs.map((portal) => (
                    <button
                      key={portal.id}
                      type="button"
                      onClick={() => handleQuickDemoLogin(portal)}
                      disabled={loading}
                      className="flex flex-col items-center justify-center p-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-500/50 hover:bg-slate-100 hover:text-slate-900 transition active:scale-95 text-xs font-semibold gap-1 group dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
                      title={`Instant login as ${portal.roleLabel}`}
                    >
                      <portal.icon className="h-4 w-4 text-teal-600 dark:text-teal-400 group-hover:scale-110 transition-transform" />
                      <span className="text-[10px] font-extrabold truncate w-full text-center">{portal.roleLabel}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Demo Credentials Summary Cards */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white/90 p-4 backdrop-blur-xl shadow-md dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                <span>Available Demo User Credentials</span>
                <span className="text-[10px] text-teal-600 dark:text-teal-400">Click to fill</span>
              </div>

              <div className="space-y-2 text-xs">
                {portalConfigs.map((portal) => (
                  <div
                    key={portal.id}
                    onClick={() => handlePortalSwitch(portal)}
                    className={`flex items-center justify-between rounded-xl p-2.5 cursor-pointer border transition ${
                      selectedPortal === portal.id
                        ? "border-teal-500/60 bg-teal-500/10 text-slate-900 dark:text-white"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:border-slate-800/80 dark:bg-slate-950/40 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <portal.icon className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />
                      <div>
                        <span className="font-bold block text-slate-900 dark:text-white">{portal.roleLabel}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{portal.email}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] bg-slate-100 border border-slate-200 text-teal-700 px-2 py-1 rounded dark:bg-slate-950 dark:border-slate-800 dark:text-teal-300">
                      password
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Credential Recovery & Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md dark:bg-slate-950/80 animate-fade-in">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-white">
            <button
              type="button"
              onClick={() => setShowHelpModal(false)}
              className="absolute right-5 top-5 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-500/20 text-teal-600 border border-teal-500/30 dark:text-teal-400">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Credential Assistance & Recovery</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Student Attendance Platform Auth Policy</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-b border-slate-200 dark:border-slate-800 py-4 my-4">
              <p>
                <strong className="text-slate-900 dark:text-white">How account logins work:</strong> Access to this system is controlled through admin provisioning. Credentials for faculty members and students are systematically issued by your institutional <span className="text-purple-600 dark:text-purple-400 font-semibold">Platform Admin</span>.
              </p>

              <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3.5 text-teal-800 dark:text-teal-200">
                <p className="font-bold text-slate-900 dark:text-white mb-1">Need a new account or password reset?</p>
                <p className="text-[11px]">
                  Log in as <strong className="text-slate-900 dark:text-white">Platform Admin</strong> to access the User Provisioning Center where you can issue new user accounts or update existing passwords.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-slate-900 dark:text-white uppercase text-[11px] tracking-wider">Default Seed Demo Logins:</p>
                {portalConfigs.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 p-2.5 dark:bg-slate-950 dark:border-slate-800">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">{p.roleLabel}</span>
                      <span className="font-mono text-slate-500 dark:text-slate-400 text-[11px]">{p.email}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handlePortalSwitch(p)
                        setShowHelpModal(false)
                      }}
                      className="rounded-lg bg-teal-500/20 border border-teal-500/30 px-3 py-1 text-xs font-bold text-teal-700 hover:bg-teal-500 hover:text-white transition dark:text-teal-300"
                    >
                      Fill & Use
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 transition font-bold text-xs px-5 py-2.5 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                Close Assistance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Login


