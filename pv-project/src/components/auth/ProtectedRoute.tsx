import { useAuth } from '../../contexts/useAuth'
import type { UserRole } from '../../api/types'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import '../../styles/auth.css'
import { dashboardPathForRole } from '../../api/roleRoutes'

export default function ProtectedRoute({ allowedRoles }: { allowedRoles: readonly UserRole[] }) {
  const { session, status, verificationError, retrySessionVerification, logout } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <div className="route-loading"><span />Checking your session</div>
  }

  if (status === 'verification-error') {
    return (
      <main className="auth-check-error" role="alert">
        <div className="auth-check-error__card">
          <span className="auth-eyebrow">SESSION CHECK</span>
          <h1>We couldn’t verify your session.</h1>
          <p>{verificationError}</p>
          <div className="auth-actions">
            <button className="auth-submit" type="button" onClick={() => void retrySessionVerification()}>Try again</button>
            <button className="auth-secondary-button" type="button" onClick={logout}>Sign out</button>
          </div>
          <Link className="auth-text-link" to="/login">Go to sign in</Link>
        </div>
      </main>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!allowedRoles.includes(session.user.role)) {
    return <Navigate to={dashboardPathForRole(session.user.role)} replace />
  }

  return <Outlet />
}
