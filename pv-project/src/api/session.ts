import { userRoles, type AuthSession, type UserResponse } from './types'

const SESSION_KEY = 'pv-project.auth-session'

function isUserResponse(value: unknown): value is UserResponse {
  if (!value || typeof value !== 'object') return false
  const user = value as Partial<UserResponse>
  return typeof user.id === 'number'
    && typeof user.name === 'string'
    && typeof user.email === 'string'
    && (typeof user.phoneNumber === 'string' || user.phoneNumber === null)
    && userRoles.includes(user.role as UserResponse['role'])
    && typeof user.active === 'boolean'
}

export function readAuthSession(): AuthSession | null {
  try {
    const serialized = window.localStorage.getItem(SESSION_KEY)
    if (!serialized) return null

    const session: unknown = JSON.parse(serialized)
    if (!session || typeof session !== 'object') {
      window.localStorage.removeItem(SESSION_KEY)
      return null
    }

    const candidate = session as Partial<AuthSession>
    if (typeof candidate.accessToken !== 'string' || !candidate.accessToken || !isUserResponse(candidate.user)) {
      window.localStorage.removeItem(SESSION_KEY)
      return null
    }

    return { accessToken: candidate.accessToken, user: candidate.user }
  } catch {
    return null
  }
}

export function persistAuthSession(session: AuthSession) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearAuthSession() {
  window.localStorage.removeItem(SESSION_KEY)
}

