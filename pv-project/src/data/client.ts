export type ClientRequestKind = 'Installation' | 'Maintenance'
export type ClientInstallationType = 'Residential solar' | 'Grid injection' | 'Hybrid + battery' | 'Commercial' | 'Water pumping' | 'EV charging'
export type ClientMaintenanceType = string
export type ClientRequestStatus = string
export type ClientQuotationStatus = string
export type ClientPaymentStatus = string
export type ClientReportStatus = string

export type ClientRequestEvent = { title: string; date: string; detail: string; done: boolean }
export type ClientRequest = {
  id: string
  clientId: string
  kind: ClientRequestKind
  installationType?: ClientInstallationType
  maintenanceType?: ClientMaintenanceType
  system: string
  location: string
  siteAddress: string
  submitted: string
  status: ClientRequestStatus
  projectId?: string
  quotationId?: string
  summary: string
  history: ClientRequestEvent[]
}

export type ClientQuotationLine = { id: string; item: string; category: string; quantity: number; unitPrice: number; lineTotal: number }
export type ClientQuotation = {
  id: string
  clientId: string
  requestId: string
  projectId?: string
  kind: ClientRequestKind
  currency: string
  total: number
  title: string
  status: ClientQuotationStatus
  lines: ClientQuotationLine[]
  created: string
  validUntil: string
  notes: string
}

export type ClientProjectMilestone = { label: string; date: string; state: string }
export type ClientProjectTask = { id: string; title: string; description: string; start: string; due: string; status: string; technicianId?: string }
export type ClientProject = {
  id: string
  clientId: string
  title: string
  kind: ClientRequestKind
  currency: string
  installationType?: ClientInstallationType
  maintenanceType?: ClientMaintenanceType
  system: string
  location: string
  status: string
  progress: number
  due: string
  total: number
  quotationId?: string
  paymentState: string
  milestones: ClientProjectMilestone[]
  tasks: ClientProjectTask[]
}

export type ClientPayment = { id: string; clientId: string; projectId: string; label: string; amount: number; currency: string; date: string; status: ClientPaymentStatus; method?: string; note: string }
export type ClientInvoice = { id: string; apiId: number; clientId: string; projectId: string; label: string; amount: number; currency: string; issued: string; status: string; paymentId?: string }
export type ClientReportPhoto = { label: string; src: string; alt: string }
export type ClientReport = { id: string; clientId: string; projectId: string; project: string; technician: string; type: ClientRequestKind; submitted: string; status: ClientReportStatus; summary: string; observations: string; managerNote?: string; photos: ClientReportPhoto[] }

export const clientInstallationTypes: ClientInstallationType[] = ['Residential solar', 'Grid injection', 'Hybrid + battery', 'Commercial', 'Water pumping', 'EV charging']
export const clientMaintenanceTypes: ClientMaintenanceType[] = []

export type ClientProfile = {
  id: string
  name: string
  initials: string
  email: string
  phone: string
  address: string
  city: string
  region: string
  clientSince: string
}

export function clientQuotationTotal(quotation: Pick<ClientQuotation, 'total'>) { return quotation.total }
