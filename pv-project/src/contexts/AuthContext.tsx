import axios from 'axios'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { getCurrentUser, loginRequest, registerRequest } from '../api/auth'
import { getApiErrorMessage } from '../api/errors'
import { clearAuthSession, persistAuthSession, readAuthSession } from '../api/session'
import { setUnauthorizedHandler } from '../api/client'
import { AuthContext } from './authContextStore'
import type { AuthStatus } from './authContextStore'
import type { AuthSession, LoginRequest, RegisterRequest } from '../api/types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readAuthSession())
  const [status, setStatus] = useState<AuthStatus>(() => readAuthSession() ? 'loading' : 'unauthenticated')
  const [notice, setNotice] = useState('')
  const [verificationError, setVerificationError] = useState('')

  const expireSession = useCallback(() => {
    clearAuthSession()
    setSession(null)
    setStatus('unauthenticated')
    setVerificationError('')
    setNotice('Your session expired. Please sign in again.')
  }, [])

  const retrySessionVerification = useCallback(async () => {
    const storedSession = readAuthSession()
    if (!storedSession) {
      setSession(null)
      setStatus('unauthenticated')
      return
    }

    setSession(storedSession)
    setStatus('loading')
    setVerificationError('')
    try {
      const user = await getCurrentUser(storedSession.accessToken)
      const verifiedSession = { accessToken: storedSession.accessToken, user }
      persistAuthSession(verifiedSession)
      setSession(verifiedSession)
      setStatus('authenticated')
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) return
      setVerificationError(getApiErrorMessage(error, 'We could not verify your saved session.'))
      setStatus('verification-error')
    }
  }, [])

  useEffect(() => {
    const storedSession = readAuthSession()
    const unregister = setUnauthorizedHandler(expireSession)
    if (!storedSession) return unregister

    let cancelled = false
    void getCurrentUser(storedSession.accessToken).then((user) => {
      if (cancelled) return
      const verifiedSession = { accessToken: storedSession.accessToken, user }
      persistAuthSession(verifiedSession)
      setSession(verifiedSession)
      setStatus('authenticated')
    }).catch((error: unknown) => {
      if (cancelled || (axios.isAxiosError(error) && error.response?.status === 401)) return
      setVerificationError(getApiErrorMessage(error, 'We could not verify your saved session.'))
      setStatus('verification-error')
    })

    return () => {
      cancelled = true
      unregister()
    }
  }, [expireSession])

  const login = useCallback(async (credentials: LoginRequest) => {
    setStatus('loading')
    setNotice('')
    setVerificationError('')
    try {
      const response = await loginRequest(credentials)
      const user = await getCurrentUser(response.accessToken)
      const authenticatedSession = { accessToken: response.accessToken, user }
      persistAuthSession(authenticatedSession)
      setSession(authenticatedSession)
      setStatus('authenticated')
      return user
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        clearAuthSession()
        setSession(null)
      }
      setStatus('unauthenticated')
      throw error
    }
  }, [])

  const register = useCallback(async (details: RegisterRequest) => {
    const user = await registerRequest(details)
    return user
  }, [])

  const logout = useCallback(() => {
    clearAuthSession()
    setSession(null)
    setStatus('unauthenticated')
    setVerificationError('')
    setNotice('You have signed out.')
  }, [])

  return (
    <AuthContext.Provider value={{ session, status, notice, verificationError, login, register, logout, retrySessionVerification }}>
      {children}
    </AuthContext.Provider>
  )
}
