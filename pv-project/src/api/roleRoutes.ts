import type { UserRole } from './types'

const dashboardPathByRole: Record<UserRole, string> = {
  ADMIN: '/admin',
  PROJECT_MANAGER: '/manager',
  TECHNICIAN: '/technician',
  CLIENT: '/client',
}

export function dashboardPathForRole(role: UserRole) {
  return dashboardPathByRole[role]
}
