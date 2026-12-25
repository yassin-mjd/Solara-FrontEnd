import axios from 'axios'
import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, LoaderCircle, SunMedium } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api/errors'
import { dashboardPathForRole } from '../api/roleRoutes'
import { useAuth } from '../contexts/useAuth'
import '../styles/auth.css'

type AuthPageProps = {
  mode: 'login' | 'register'
}

type LocationState = {
  registered?: boolean
}

export default function AuthPage({ mode }: AuthPageProps) {
  const isLogin = mode === 'login'
  const navigate = useNavigate()
  const location = useLocation()
  const { session, status, notice, login, register } = useAuth()
  const locationState = location.state as LocationState | null
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (status === 'authenticated' && session) {
    return <Navigate to={dashboardPathForRole(session.user.role)} replace />
  }

  if (status === 'loading' && session) {
    return <div className="route-loading"><span />Checking your session</div>
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!isLogin && password !== confirmPassword) {
      setError('The passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      if (isLogin) {
        const user = await login({ email: email.trim(), password })
        navigate(dashboardPathForRole(user.role), { replace: true })
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
        })
        setPassword('')
        setConfirmPassword('')
        navigate('/login', { replace: true, state: { registered: true } })
      }
    } catch (requestError) {
      if (!isLogin && axios.isAxiosError(requestError) && requestError.response?.status === 409) {
        setError('An account already uses this email address or phone number. Sign in or use different details.')
      } else {
        setError(getApiErrorMessage(
          requestError,
          isLogin ? 'Email or password is incorrect.' : 'We could not create your account. Check the details and try again.',
        ))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-header">
        <Link className="auth-brand" to="/"><span><SunMedium size={22} /></span>solara</Link>
        <Link className="auth-back-link" to="/"><ArrowLeft size={15} /> Back to Solara</Link>
      </header>

      <section className="auth-layout">
        <div className="auth-intro">
          <span className="auth-eyebrow"><i /> SOLARA PROJECT PORTAL</span>
          <h1>{isLogin ? <>Good energy,<br /><em>one clear view.</em></> : <>Make your next<br /><em>step solar.</em></>}</h1>
          <p>{isLogin
            ? 'Sign in to open the workspace for your account. Your dashboard is selected from the role returned by the API.'
            : 'Create a client account to follow your photovoltaic requests and project updates.'}</p>
          <div className="auth-intro-note"><span><SunMedium size={17} /></span><div><strong>One workspace for every role</strong><small>Clients, technicians, project managers, and administrators use the same secure sign-in.</small></div></div>
        </div>

        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-card-heading">
            <div><span className="auth-card-kicker">{isLogin ? 'WELCOME BACK' : 'CLIENT REGISTRATION'}</span><h2 id="auth-title">{isLogin ? 'Sign in' : 'Create your account'}</h2></div>
            <span className="auth-card-mark"><SunMedium size={19} /></span>
          </div>
          {locationState?.registered && isLogin && <p className="auth-success" role="status">Your account was created. Sign in to continue.</p>}
          {notice && isLogin && <p className="auth-success" role="status">{notice}</p>}

          <form className="auth-form" onSubmit={submit}>
            {!isLogin && <label>Full name<input autoComplete="name" required maxLength={150} value={name} onChange={(event) => setName(event.target.value)} /></label>}
            <label>Email address<input type="email" autoComplete="email" required maxLength={180} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            {!isLogin && <label>Phone number <span className="auth-optional">Optional</span><input type="tel" autoComplete="tel" maxLength={20} value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} /></label>}
            <label>Password<input type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} required minLength={isLogin ? undefined : 8} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            {!isLogin && <label>Confirm password<input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting ? <><LoaderCircle size={17} className="auth-spinner" />{isLogin ? 'Signing in' : 'Creating account'}</> : <>{isLogin ? 'Sign in to your workspace' : 'Create client account'} <ArrowRight size={17} /></>}
            </button>
          </form>

          <p className="auth-switch">{isLogin ? 'New to Solara?' : 'Already have an account?'}{' '}
            <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Create a client account' : 'Sign in'} <ArrowUpRight size={13} /></Link>
          </p>
          {!isLogin && <p className="auth-form-footnote">Registration creates a CLIENT account. Staff roles are assigned by an administrator.</p>}
        </section>
      </section>
      <footer className="auth-footer"><Link to="/">© {new Date().getFullYear()} Solara Energy</Link><span>Secure account access</span></footer>
    </main>
  )
}
