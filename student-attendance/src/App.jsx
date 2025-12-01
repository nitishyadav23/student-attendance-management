import React from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import { ToastContainer } from "react-toastify"
import Layout from "./components/Layout"
import LoginPage from "./Pages/Login"
import TeacherDashboard from "../src/Pages/TeacherDashboard"
import StudentRecords from "../src/Pages/StudentRecords"
import ProtectedRoute from "../src/routes/ProtectedRoutes"
import { useAuth } from "./context/AuthContext"


function App() {
  const { user } = useAuth()

  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>

          <Route
            index
            element={
              user ? user.role === "teacher" ? <Navigate to="/dashboard" /> : <Navigate to="/records" /> : <LoginPage />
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
