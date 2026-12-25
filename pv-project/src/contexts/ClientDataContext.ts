import { createContext, useContext } from 'react'
import type { ClientInvoice, ClientPayment, ClientProfile, ClientProject, ClientQuotation, ClientQuotationStatus, ClientReport, ClientRequest } from '../data/client'

export type NewClientRequest = { kind: 'Installation' | 'Maintenance'; installationType?: string; city: string; siteAddress: string; summary: string }
export type ClientDataValue = {
  requests: ClientRequest[]
  quotations: ClientQuotation[]
  projects: ClientProject[]
  payments: ClientPayment[]
  invoices: ClientInvoice[]
  reports: ClientReport[]
  reportsUnavailable: boolean
  profile: ClientProfile
  loading: boolean
  error: string
  reload: () => Promise<void>
  createRequest: (request: NewClientRequest) => Promise<void>
  updateQuotationStatus: (quotationId: string, status: ClientQuotationStatus) => Promise<void>
  updateProfile: (profile: Pick<ClientProfile, 'name' | 'phone'>) => Promise<void>
}

export const ClientDataContext = createContext<ClientDataValue | null>(null)

export function useClientData() {
  const context = useContext(ClientDataContext)
  if (!context) throw new Error('Client pages must be rendered inside ClientDataProvider.')
  return context
}
