import { createContext } from 'react'
import type { AuthSession, LoginRequest, RegisterRequest, UserResponse } from '../api/types'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'verification-error'

export type AuthContextValue = {
  session: AuthSession | null
  status: AuthStatus
  notice: string
  verificationError: string
  login: (credentials: LoginRequest) => Promise<UserResponse>
  register: (details: RegisterRequest) => Promise<UserResponse>
  logout: () => void
  retrySessionVerification: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
