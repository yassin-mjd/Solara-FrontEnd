import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RouteErrorBoundary from './components/ui/RouteErrorBoundary'
import ProtectedRoute from './components/auth/ProtectedRoute'
import ManagerLayout from './layouts/ManagerLayout'
import PrivateLayout from './layouts/PrivateLayout'
import PublicLayout from './layouts/PublicLayout'
import TechnicianLayout from './layouts/TechnicianLayout'
import ClientLayout from './layouts/ClientLayout'

const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminSectionPage = lazy(() => import('./pages/AdminSectionPage'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const PublicLanding = lazy(() => import('./pages/PublicLanding'))
const ManagerDashboard = lazy(() => import('./pages/ManagerDashboard'))
const ManagerSectionPage = lazy(() => import('./pages/ManagerSectionPage'))
const TechnicianDashboard = lazy(() => import('./pages/TechnicianDashboard'))
const TechnicianMissionsPage = lazy(() => import('./pages/TechnicianMissionsPage'))
const TechnicianMissionDetailPage = lazy(() => import('./pages/TechnicianMissionDetailPage'))
const TechnicianMaterialsPage = lazy(() => import('./pages/TechnicianMaterialsPage'))
const TechnicianReportsPage = lazy(() => import('./pages/TechnicianReportsPage'))
const TechnicianProfilePage = lazy(() => import('./pages/TechnicianProfilePage'))
const ClientDashboard = lazy(() => import('./pages/ClientDashboard'))
const ClientRequestsPage = lazy(() => import('./pages/ClientRequestsPage'))
const ClientProjectsPage = lazy(() => import('./pages/ClientProjectsPage'))
const ClientQuotationsPage = lazy(() => import('./pages/ClientQuotationsPage'))
const ClientPaymentsPage = lazy(() => import('./pages/ClientPaymentsPage'))
const ClientReportsPage = lazy(() => import('./pages/ClientReportsPage'))
const ClientProfilePage = lazy(() => import('./pages/ClientProfilePage'))

function App() {
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<div className="route-loading"><span />Preparing your workspace</div>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<PublicLanding />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<PrivateLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path=":section" element={<AdminSectionPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['PROJECT_MANAGER']} />}>
            <Route path="/manager" element={<ManagerLayout />}>
              <Route index element={<ManagerDashboard />} />
              <Route path=":section" element={<ManagerSectionPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['TECHNICIAN']} />}>
            <Route path="/technician" element={<TechnicianLayout />}>
              <Route index element={<TechnicianDashboard />} />
              <Route path="missions" element={<TechnicianMissionsPage />} />
              <Route path="missions/:id" element={<TechnicianMissionDetailPage />} />
              <Route path="materials" element={<TechnicianMaterialsPage />} />
              <Route path="reports" element={<TechnicianReportsPage />} />
              <Route path="profile" element={<TechnicianProfilePage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['CLIENT']} />}>
            <Route path="/client" element={<ClientLayout />}>
              <Route index element={<ClientDashboard />} />
              <Route path="requests" element={<ClientRequestsPage />} />
              <Route path="projects" element={<ClientProjectsPage />} />
              <Route path="quotations" element={<ClientQuotationsPage />} />
              <Route path="payments" element={<ClientPaymentsPage />} />
              <Route path="reports" element={<ClientReportsPage />} />
              <Route path="profile" element={<ClientProfilePage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  )
}

export default App
