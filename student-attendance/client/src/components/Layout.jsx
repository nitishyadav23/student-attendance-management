import { NavLink, Outlet } from "react-router-dom"
import { useAuth } from "../Context/Authcontext"
import { useTheme } from "../Context/ThemeContext"
import { BarChart2, BookOpen, LogOut, Moon, Sun, User, Database, CheckCircle, Shield, Bookmark } from "react-feather"
import { ThreeDCanvas } from "./ThreeDCanvas"
import { CookieBanner } from "./CookieBanner"

const Layout = () => {
  const { user, logout, isAuthenticated } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const navItems =
    user?.role === "admin"
      ? [{ to: "/admin", label: "Platform Admin Portal", icon: Shield }]
      : user?.role === "teacher"
      ? [{ to: "/dashboard", label: "Teacher Dashboard", icon: BarChart2 }]
      : [{ to: "/records", label: "My Attendance Records", icon: BookOpen }]

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 font-sans selection:bg-teal-500 selection:text-white">
      {/* 3D Parallax Background */}
      <ThreeDCanvas />

      {/* Cookie Banner */}
      <CookieBanner />

      {isAuthenticated && (
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80 transition-all shadow-sm">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-lg font-bold text-white shadow-lg shadow-teal-500/25 border border-white/20">
                SA
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight">Education Platform</h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400 border border-emerald-500/20">
                    <CheckCircle className="h-2.5 w-2.5" /> Auth Active
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Bookmark className="h-3 w-3 text-teal-500" />
                  <span className="truncate max-w-[240px]">{user?.institution || "EduPlatform Administrative"}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <nav className="flex rounded-xl bg-slate-100/80 p-1 backdrop-blur dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-800/50">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-bold transition-all duration-200 ${
                          isActive
                            ? "bg-white text-teal-600 shadow-sm dark:bg-slate-800 dark:text-teal-300"
                            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavLink>
                  )
                })}
              </nav>

              <button
                type="button"
                onClick={toggleTheme}
                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-sm transition hover:border-teal-400 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-teal-400"
                aria-label="Toggle theme"
                title="Toggle light/dark mode"
              >
                {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-teal-600" />}
              </button>

              <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 md:flex">
                <div className="grid h-6 w-6 place-items-center rounded-full bg-teal-500/10 text-teal-600 dark:bg-teal-400/20 dark:text-teal-300">
                  <User className="h-3.5 w-3.5" />
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-100">{user?.name}</span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase border ${
                    user?.role === "admin"
                      ? "bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-300"
                      : user?.role === "teacher"
                      ? "bg-teal-500/10 text-teal-600 border-teal-500/20 dark:text-teal-300"
                      : "bg-cyan-500/10 text-cyan-600 border-cyan-500/20 dark:text-cyan-300"
                  }`}
                >
                  {user?.role}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                title="Logout from platform"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-3.5 text-xs font-bold text-white shadow-md shadow-rose-500/20 transition hover:from-rose-700 hover:to-red-700 active:scale-95"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </div>
        </header>
      )}

      <main className={isAuthenticated ? "relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" : "relative z-10"}>
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
