import { apiClient } from './client'
import type { AuthResponse, LoginRequest, RegisterRequest, UserResponse } from './types'

export async function loginRequest(credentials: LoginRequest) {
  const response = await apiClient.post<AuthResponse>('/api/auth/login', credentials)
  return response.data
}

export async function registerRequest(details: RegisterRequest) {
  const response = await apiClient.post<UserResponse>('/api/auth/register', details)
  return response.data
}

export async function getCurrentUser(accessToken?: string) {
  const response = await apiClient.get<UserResponse>('/api/auth/me', accessToken
    ? { headers: { Authorization: `Bearer ${accessToken}` } }
    : undefined)
  return response.data
}
