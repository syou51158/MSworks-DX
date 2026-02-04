import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import Login from "@/pages/Login"
import SignUp from "@/pages/SignUp"
import Dashboard from "@/pages/Dashboard"
import NewReport from "@/pages/DailyReport/New"
import Attendance from "@/pages/Attendance"
import Expenses from "@/pages/Expenses"
import Projects from "@/pages/Projects"
import AdminDashboard from "@/pages/AdminDashboard"

import { useUserRole } from "@/hooks/useUserRole"

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<boolean | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(!!session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(!!session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (session === null) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div> // Or a spinner
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { role, loading } = useUserRole()

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  if (role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        {/* Placeholder routes for now */}
        <Route path="/reports/new" element={<ProtectedRoute><NewReport /></ProtectedRoute>} />
        <Route path="/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
        <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
        <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  )
}

export default App
