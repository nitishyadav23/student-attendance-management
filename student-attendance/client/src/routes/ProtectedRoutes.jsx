import { Navigate } from "react-router-dom"
import { useAuth } from "../Context/Authcontext"

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const targetPath = user.role === "admin" ? "/admin" : user.role === "teacher" ? "/dashboard" : "/records"
    return <Navigate to={targetPath} replace />
  }

  return children
}

export default ProtectedRoute
