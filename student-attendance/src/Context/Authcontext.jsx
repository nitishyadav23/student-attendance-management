import { createContext, useContext, useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is stored in localStorage
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      setLoading(true)
      // Mock API call - in a real app, this would be an actual API request
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock users for demo purposes
      const users = [
        { id: "1", name: "John Teacher", email: "teacher@example.com", password: "password", role: "teacher" },
        { id: "2", name: "Jane Student", email: "student@example.com", password: "password", role: "student" },
      ]

      const foundUser = users.find((u) => u.email === email && u.password === password)

      if (!foundUser) {
        throw new Error("Invalid credentials")
      }

      const { password: _, ...userWithoutPassword } = foundUser
      const userData = { ...userWithoutPassword }

      setUser(userData)
      localStorage.setItem("user", JSON.stringify(userData))

      toast.success(`Welcome back, ${userData.name}!`)

      // Redirect based on role
      if (userData.role === "teacher") {
        navigate("/dashboard")
      } else {
        navigate("/records")
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed")
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
    navigate("/")
    toast.info("You have been logged out")
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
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
