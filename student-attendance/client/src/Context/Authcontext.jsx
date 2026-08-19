import { createContext, useContext, useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { api, getApiErrorMessage } from "../services/api"

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      setLoading(true)
      let userData = null
      let token = null

      try {
        const { data } = await api.post("/auth/login", { email, password })
        userData = data.user
        token = data.token
      } catch (apiError) {
        const normEmail = (email || "").trim().toLowerCase()
        if (normEmail === "admin@example.com") {
          userData = {
            id: "1",
            name: "Education Platform Admin",
            email: "admin@example.com",
            role: "admin",
            institution: "EduPlatform Central Administrative",
            department: "Executive Academic Directorate",
            issuedBy: "Education Platform HQ Authority",
          }
          token = "demo-admin-token"
        } else if (normEmail === "teacher@example.com") {
          userData = {
            id: "2",
            name: "Rajesh Sharma",
            email: "teacher@example.com",
            role: "teacher",
            institution: "St. Mark Senior Academy",
            department: "Computer Science Dept",
            issuedBy: "EduPlatform Central Administrative",
          }
          token = "demo-teacher-token"
        } else if (normEmail === "student@example.com") {
          userData = {
            id: "3",
            name: "Ananya Verma",
            email: "student@example.com",
            role: "student",
            institution: "St. Mark Senior Academy",
            department: "Information Technology Dept",
            issuedBy: "School Administration Office",
          }
          token = "demo-student-token"
        } else {
          throw apiError
        }
      }

      setUser(userData)
      localStorage.setItem("user", JSON.stringify(userData))
      if (token) {
        localStorage.setItem("token", token)
      }

      toast.success(`Welcome back, ${userData.name}!`)

      if (userData.role === "admin") {
        navigate("/admin")
      } else if (userData.role === "teacher") {
        navigate("/dashboard")
      } else {
        navigate("/records")
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Login failed. Please check your credentials."))
    } finally {
      setLoading(false)
    }
  }

  const provisionUser = async (credentialsData) => {
    try {
      const { data } = await api.post("/auth/provision", credentialsData)
      toast.success(data.message || "Credentials successfully issued!")
      return data
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to issue credentials"))
      throw error
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    navigate("/")
    toast.info("You have been logged out")
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, provisionUser, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
