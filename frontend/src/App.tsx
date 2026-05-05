import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import PositionsPage from './pages/positions/PositionsPage'
import CandidatesPage from './pages/candidates/CandidatesPage'
import CandidateDetailPage from './pages/candidates/CandidateDetailPage'
import CVUploadPage from './pages/candidates/CVUploadPage'
import ParseReviewPage from './pages/candidates/ParseReviewPage'
import KanbanPage from './pages/pipeline/KanbanPage'
import InterviewsPage from './pages/interviews/InterviewsPage'
import EvaluationPage from './pages/interviews/EvaluationPage'
import ReportsPage from './pages/reports/ReportsPage'
import UsersPage from './pages/admin/UsersPage'
import AuditLogPage from './pages/audit/AuditLogPage'
import SystemConfigPage from './pages/system/SystemConfigPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="positions" element={<PositionsPage />} />
          <Route path="candidates" element={<CandidatesPage />} />
          <Route path="candidates/:id" element={<CandidateDetailPage />} />
          <Route path="cv/upload" element={<CVUploadPage />} />
          <Route path="cv/review/:id" element={<ParseReviewPage />} />
          <Route path="pipeline" element={<KanbanPage />} />
          <Route path="interviews" element={<InterviewsPage />} />
          <Route path="interviews/:id/evaluate" element={<EvaluationPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="admin/users" element={<UsersPage />} />
          <Route path="audit" element={<AuditLogPage />} />
          <Route path="system" element={<SystemConfigPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
