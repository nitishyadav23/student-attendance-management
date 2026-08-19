import React from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import { ToastContainer } from "react-toastify"
import Layout from "./components/Layout"
import LoginPage from "./Pages/Login"
import AdminDashboard from "./Pages/AdminDashboard"
import TeacherDashboard from "./Pages/TeacherDashboard"
import StudentRecords from "./Pages/StudentRecords"
import ProtectedRoute from "./routes/ProtectedRoutes"
import { useAuth } from "./Context/Authcontext"

function App() {
  const { user } = useAuth()

  const getDefaultRedirect = () => {
    if (!user) return <LoginPage />
    if (user.role === "admin") return <Navigate to="/admin" replace />
    if (user.role === "teacher") return <Navigate to="/dashboard" replace />
    return <Navigate to="/records" replace />
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={getDefaultRedirect()} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/records"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentRecords />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  )
}

export default App
