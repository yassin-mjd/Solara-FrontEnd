import { apiClient } from './client'
import type { UserResponse } from './types'

export type CustomerRequestResponse = {
  id: number
  clientId: number
  assignedProjectManagerId: number | null
  requestType: 'INSTALLATION' | 'MAINTENANCE'
  installationType: string | null
  city: string
  siteAddress: string | null
  description: string
  estimatedCapacityKw?: number | null
  technicalStudyNotes?: string | null
  estimatedBudget?: number | null
  availableRoofAreaSqm?: number | null
  monthlyConsumptionKwh?: number | null
  requestedBatteryCapacityKwh?: number | null
  gridConnectionAvailable?: boolean | null
  technicalConstraints?: string | null
  technicalStudyCompletedAt?: string | null
  siteVisitScheduledAt?: string | null
  siteVisitAddress?: string | null
  siteVisitNotes?: string | null
  status: string
  createdAt: string
  updatedAt: string
}

export type ProjectResponse = {
  id: number
  quoteId: number
  requestId: number
  clientId: number
  projectManagerId: number
  name: string
  projectType: string
  budgetAmount: number
  currency: string
  status: string
  plannedStartDate: string
  plannedEndDate: string
  startedAt: string | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export type ProjectProgressResponse = {
  projectId: number
  totalTasks: number
  completedTasks: number
  totalMilestones: number
  achievedMilestones: number
  completionPercentage: number
}

export type InvoiceResponse = {
  id: number
  invoiceNumber: string
  paymentId: number
  quoteId: number
  clientId: number
  amount: number
  currency: string
  paymentMethod: string
  transactionReference: string | null
  paidAt: string | null
  issuedAt: string
}

export type InterventionResponse = {
  id: number
  projectId: number
  clientId: number
  projectManagerId: number
  assignedTechnicianId: number | null
  title: string
  type: string
  description: string | null
  scheduledStartAt: string
  scheduledEndAt: string
  status: string
  completionReport: string | null
  correctionNote: string | null
  startedAt: string | null
  completedAt: string | null
  validatedById: number | null
  validatedAt: string | null
  createdAt: string
  updatedAt: string
}

export type InventoryItemResponse = {
  id: number
  sku: string
  name: string
  description: string | null
  category: string
  unit: string
  quantityOnHand: number
  quantityReserved: number
  quantityAvailable: number
  minimumStock: number
  lowStock: boolean
  active: boolean
  createdAt: string
  updatedAt: string
}

async function getList<T>(path: string) {
  const response = await apiClient.get<T[]>(path)
  return response.data
}

export const getAdminUsers = () => getList<UserResponse>('/api/users')
export const getAdminRequests = () => getList<CustomerRequestResponse>('/api/requests')
export const getAdminProjects = () => getList<ProjectResponse>('/api/projects')
export const getAdminInvoices = () => getList<InvoiceResponse>('/api/invoices')
export const getAdminInterventions = () => getList<InterventionResponse>('/api/interventions')
export const getAdminInventoryItems = () => getList<InventoryItemResponse>('/api/inventory/items')

export async function getProjectProgress(projectId: number) {
  const response = await apiClient.get<ProjectProgressResponse>(`/api/projects/${projectId}/progress`)
  return response.data
}

export function displayEnum(value: string | null | undefined) {
  if (!value) return '—'
  return value.toLowerCase().split('_').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ')
}

export function displayDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}
