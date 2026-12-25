import { Activity, BriefcaseBusiness, CircleDollarSign, ClipboardList, UsersRound, type LucideIcon } from 'lucide-react'
import type { UserResponse } from '../api/types'
import type { CustomerRequestResponse, InvoiceResponse, ProjectResponse } from '../api/adminData'
import { displayEnum } from '../api/adminData'

export type Metric = {
  label: string
  value: string
  note: string
  change?: string
  trend?: 'up' | 'down'
  icon: LucideIcon
  tone: 'green' | 'mint' | 'gold' | 'blue' | 'rose' | 'forest'
}

export type RequestRecord = {
  id: number
  client: string
  initials: string
  city: string
  installation: string
  submitted: string
  manager: string
  status: string
}

export type ProjectRecord = {
  id: number
  name: string
  client: string
  progress: number | null
  status: string
  updatedAt: string
}

export type ChartPoint = { month: string; revenue: number; requests: number }
export type StatusPoint = { name: string; value: number; color: string }
export type InstallationPoint = { name: string; projects: number; color: string }

const projectStatuses = [
  { status: 'IN_PROGRESS', color: '#1d6b50' },
  { status: 'PLANNED', color: '#b9dccb' },
  { status: 'COMPLETED', color: '#e9b949' },
  { status: 'ON_HOLD', color: '#9ec6d0' },
  { status: 'CANCELLED', color: '#dfe8e1' },
]

const installationTypes = [
  { type: 'RESIDENTIAL_SOLAR', name: 'Residential solar', color: '#1d6b50' },
  { type: 'SOLAR_GRID_INJECTION', name: 'Grid injection', color: '#39866a' },
  { type: 'HYBRID_WITH_BATTERIES', name: 'Hybrid + batteries', color: '#89b99e' },
  { type: 'INDUSTRIAL_TERTIARY_SOLAR', name: 'Industrial / tertiary', color: '#e9b949' },
  { type: 'SOLAR_PUMPING', name: 'Solar pumping', color: '#9ec6d0' },
  { type: 'SOLAR_EV_CHARGING_STATIONS', name: 'EV charging', color: '#d5a66d' },
]

const pendingRequestStatuses = new Set([
  'SUBMITTED',
  'ASSIGNED_TO_PROJECT_MANAGER',
  'TECHNICAL_STUDY_IN_PROGRESS',
  'SITE_VISIT_SCHEDULED',
  'TECHNICAL_STUDY_COMPLETED',
])

function invoiceCurrencyTotals(invoices: InvoiceResponse[], year: number) {
  const totals = new Map<string, number>()
  for (const invoice of invoices) {
    const paidAt = invoice.paidAt ?? invoice.issuedAt
    if (!paidAt || new Date(paidAt).getFullYear() !== year) continue
    totals.set(invoice.currency, (totals.get(invoice.currency) ?? 0) + invoice.amount)
  }
  if (totals.size === 0) return '0 MAD'
  return [...totals.entries()].map(([currency, amount]) => `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(amount)} ${currency}`).join(' · ')
}

export function buildMetrics(users: UserResponse[], requests: CustomerRequestResponse[], projects: ProjectResponse[], invoices: InvoiceResponse[], now = new Date()): Metric[] {
  const clients = users.filter((user) => user.role === 'CLIENT').length
  const activeProjects = projects.filter((project) => project.status === 'IN_PROGRESS').length
  const completedProjects = projects.filter((project) => project.status === 'COMPLETED').length
  const pendingRequests = requests.filter((request) => pendingRequestStatuses.has(request.status)).length

  return [
    { label: 'Total clients', value: clients.toLocaleString(), note: 'Registered client accounts', icon: UsersRound, tone: 'green' },
    { label: 'Total projects', value: projects.length.toLocaleString(), note: 'Projects in the database', icon: BriefcaseBusiness, tone: 'mint' },
    { label: 'Pending requests', value: pendingRequests.toLocaleString(), note: 'Requests not closed or converted', icon: ClipboardList, tone: 'gold' },
    { label: 'Active projects', value: activeProjects.toLocaleString(), note: 'Currently in progress', icon: Activity, tone: 'blue' },
    { label: 'Completed projects', value: completedProjects.toLocaleString(), note: 'Marked completed', icon: BriefcaseBusiness, tone: 'rose' },
    { label: 'Paid invoice value', value: invoiceCurrencyTotals(invoices, now.getFullYear()), note: `Issued or paid in ${now.getFullYear()}`, icon: CircleDollarSign, tone: 'forest' },
  ]
}

export function buildRevenueData(invoices: InvoiceResponse[], requests: CustomerRequestResponse[], now = new Date()): ChartPoint[] {
  const start = new Date(now.getFullYear(), now.getMonth() - 11, 1)
  const points = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth() + index, 1)
    return {
      year: date.getFullYear(),
      monthIndex: date.getMonth(),
      month: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date),
      revenue: 0,
      requests: 0,
    }
  })
  const pointByKey = new Map(points.map((point) => [`${point.year}-${point.monthIndex}`, point]))

  for (const invoice of invoices) {
    if (invoice.currency !== 'MAD') continue
    const value = invoice.paidAt ?? invoice.issuedAt
    if (!value) continue
    const date = new Date(value)
    const point = pointByKey.get(`${date.getFullYear()}-${date.getMonth()}`)
    if (point && Number.isFinite(invoice.amount)) point.revenue += invoice.amount
  }
  for (const request of requests) {
    const date = new Date(request.createdAt)
    const point = pointByKey.get(`${date.getFullYear()}-${date.getMonth()}`)
    if (point) point.requests += 1
  }

  return points.map(({ month, revenue, requests: count }) => ({ month, revenue: Math.round(revenue * 100) / 100, requests: count }))
}

export function buildProjectStatusData(projects: ProjectResponse[]): StatusPoint[] {
  return projectStatuses.map(({ status, color }) => ({
    name: displayEnum(status),
    value: projects.filter((project) => project.status === status).length,
    color,
  }))
}

export function buildInstallationTypeData(requests: CustomerRequestResponse[]): InstallationPoint[] {
  return installationTypes.map(({ type, name, color }) => ({
    name,
    projects: requests.filter((request) => request.requestType === 'INSTALLATION' && request.installationType === type).length,
    color,
  }))
}

export function toRequestRecord(request: CustomerRequestResponse, usersById: Map<number, UserResponse>): RequestRecord {
  const client = usersById.get(request.clientId)?.name ?? `Client #${request.clientId}`
  const manager = request.assignedProjectManagerId
    ? usersById.get(request.assignedProjectManagerId)?.name ?? `Manager #${request.assignedProjectManagerId}`
    : 'Unassigned'
  const initials = client.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'CL'
  return {
    id: request.id,
    client,
    initials,
    city: request.city,
    installation: request.requestType === 'INSTALLATION' ? displayEnum(request.installationType) : 'Maintenance',
    submitted: request.createdAt,
    manager,
    status: request.status,
  }
}

export function toProjectRecord(project: ProjectResponse, usersById: Map<number, UserResponse>, progress: number | null): ProjectRecord {
  return {
    id: project.id,
    name: project.name,
    client: usersById.get(project.clientId)?.name ?? `Client #${project.clientId}`,
    progress,
    status: project.status,
    updatedAt: project.updatedAt,
  }
}
