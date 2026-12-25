import axios from 'axios'
import { readAuthSession } from './session'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:9999'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
})

type UnauthorizedHandler = () => void
let unauthorizedHandler: UnauthorizedHandler | null = null

function isPublicAuthenticationRequest(url?: string) {
  return url === '/api/auth/login' || url === '/api/auth/register'
}

export function setUnauthorizedHandler(handler: UnauthorizedHandler): () => void {
  unauthorizedHandler = handler
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null
  }
}

apiClient.interceptors.request.use((config) => {
  if (!isPublicAuthenticationRequest(config.url)) {
    const token = readAuthSession()?.accessToken
    if (token && !config.headers.has('Authorization')) {
      config.headers.set('Authorization', `Bearer ${token}`)
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)
      && error.response?.status === 401
      && !isPublicAuthenticationRequest(error.config?.url)) {
      unauthorizedHandler?.()
    }
    return Promise.reject(error)
  },
)
