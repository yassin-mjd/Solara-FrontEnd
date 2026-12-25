export const userRoles = ['ADMIN', 'PROJECT_MANAGER', 'TECHNICIAN', 'CLIENT'] as const

export type UserRole = typeof userRoles[number]

export type UserResponse = {
  id: number
  name: string
  email: string
  phoneNumber: string | null
  role: UserRole
  active: boolean
}

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  name: string
  email: string
  password: string
  phoneNumber?: string
}

export type AuthResponse = {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: UserResponse
}

export type AuthSession = {
  accessToken: string
  user: UserResponse
}
