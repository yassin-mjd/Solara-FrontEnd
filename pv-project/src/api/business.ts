import { apiClient } from './client'
import type { UserResponse, UserRole } from './types'
import type { CustomerRequestResponse, InterventionResponse, InventoryItemResponse, InvoiceResponse, ProjectProgressResponse, ProjectResponse } from './adminData'

export type RequestHistoryResponse = { id: number; requestId: number; previousStatus: string | null; status: string; actorId: number; note: string | null; changedAt: string }
export type QuoteLineResponse = { id: number; description: string; quantity: number; unitPrice: number; lineTotal: number }
export type PaymentTermResponse = { id: number; trigger: string; description: string; percentage: number | null; amount: number; dueDate: string | null; status: string }
export type QuoteResponse = { id: number; requestId: number; clientId: number; quoteNumber: string; currency: string; quoteType: string; totalAmount: number; status: string; validUntil: string; lines: QuoteLineResponse[]; paymentTerms: PaymentTermResponse[]; createdAt: string; updatedAt: string }
export type PaymentResponse = { id: number; paymentTermId: number; amount: number; method: string; status: string; transactionReference: string | null; paidAt: string | null }
export type ProjectTaskResponse = { id: number; projectId: number; title: string; description: string | null; assignedTechnicianId: number | null; plannedStartDate: string; dueDate: string; status: string; completedAt: string | null; createdAt: string; updatedAt: string }
export type ProjectMilestoneResponse = { id: number; projectId: number; title: string; description: string | null; targetDate: string; status: string; achievedAt: string | null; createdAt: string; updatedAt: string }
export type MaterialRequestLine = { itemId: number; sku: string; itemName: string; unit: string; quantity: number }
export type MaterialRequestResponse = { id: number; interventionId: number; technicianId: number; projectManagerId: number; requestedById: number; status: string; requestNote: string; decisionNote: string | null; reviewedById: number | null; reviewedAt: string | null; reservationId: number | null; lines: MaterialRequestLine[]; createdAt: string; updatedAt: string }
export type InterventionPhotoResponse = { id: number; interventionId: number; fileName: string; contentType: string; size: number; uploadedById: number; createdAt: string; downloadUrl: string }

async function getList<T>(url: string) { return (await apiClient.get<T[]>(url)).data }

export const getUsers = () => getList<UserResponse>('/api/users')
export const getRequests = (status?: string) => getList<CustomerRequestResponse>(status ? `/api/requests?status=${encodeURIComponent(status)}` : '/api/requests')
export const getRequest = async (id: number) => (await apiClient.get<CustomerRequestResponse>(`/api/requests/${id}`)).data
export const getRequestHistory = (id: number) => getList<RequestHistoryResponse>(`/api/requests/${id}/history`)
export const createRequest = async (body: { requestType: 'INSTALLATION' | 'MAINTENANCE'; installationType?: string; city: string; siteAddress?: string; description: string }) => (await apiClient.post<CustomerRequestResponse>('/api/requests', body)).data
export const updateRequestStatus = async (id: number, status: string, note?: string) => (await apiClient.patch<CustomerRequestResponse>(`/api/requests/${id}/status`, { status, note })).data
export const assignRequest = async (id: number, projectManagerId: number, note?: string) => (await apiClient.patch<CustomerRequestResponse>(`/api/requests/${id}/assignment`, { projectManagerId, note })).data
export const saveTechnicalStudy = async (id: number, body: { notes: string; estimatedCapacityKw: number; estimatedBudget: number; availableRoofAreaSqm?: number; monthlyConsumptionKwh?: number; requestedBatteryCapacityKwh?: number; gridConnectionAvailable?: boolean; technicalConstraints?: string }) => (await apiClient.put<CustomerRequestResponse>(`/api/requests/${id}/technical-study`, body)).data
export const scheduleSiteVisit = async (id: number, body: { scheduledAt: string; address: string; notes?: string }) => (await apiClient.put<CustomerRequestResponse>(`/api/requests/${id}/site-visit`, body)).data

export const getProjects = () => getList<ProjectResponse>('/api/projects')
export const getProject = async (id: number) => (await apiClient.get<ProjectResponse>(`/api/projects/${id}`)).data
export const getProjectProgressData = async (id: number) => (await apiClient.get<ProjectProgressResponse>(`/api/projects/${id}/progress`)).data
export const getProjectTasks = (id: number) => getList<ProjectTaskResponse>(`/api/projects/${id}/tasks`)
export const getProjectMilestones = (id: number) => getList<ProjectMilestoneResponse>(`/api/projects/${id}/milestones`)
export const updateTaskStatus = async (projectId: number, taskId: number, status: string) => (await apiClient.patch<ProjectTaskResponse>(`/api/projects/${projectId}/tasks/${taskId}/status`, { status })).data
export const changeProjectStatus = async (id: number, status: string) => (await apiClient.patch<ProjectResponse>(`/api/projects/${id}/status`, { status })).data
export const createProjectTask = async (projectId: number, body: { title: string; description?: string; plannedStartDate: string; dueDate: string; technicianId?: number }) => (await apiClient.post<ProjectTaskResponse>(`/api/projects/${projectId}/tasks`, body)).data
export const updateProjectTask = async (projectId: number, taskId: number, body: { title: string; description?: string; plannedStartDate: string; dueDate: string; technicianId?: number }) => (await apiClient.put<ProjectTaskResponse>(`/api/projects/${projectId}/tasks/${taskId}`, body)).data
export const createProjectMilestone = async (projectId: number, body: { title: string; description?: string; targetDate: string }) => (await apiClient.post<ProjectMilestoneResponse>(`/api/projects/${projectId}/milestones`, body)).data
export const updateMilestoneStatus = async (projectId: number, milestoneId: number, status: string) => (await apiClient.patch<ProjectMilestoneResponse>(`/api/projects/${projectId}/milestones/${milestoneId}/status`, { status })).data

export const getQuotesByClient = (clientId: number) => getList<QuoteResponse>(`/api/quotes?clientId=${clientId}`)
export const getQuote = async (id: number) => (await apiClient.get<QuoteResponse>(`/api/quotes/${id}`)).data
export const updateQuoteStatus = async (id: number, status: string) => (await apiClient.patch<QuoteResponse>(`/api/quotes/${id}/status`, { status })).data
export const createQuote = async (body: { requestId: number; currency: string; validUntil: string; lines: { description: string; quantity: number; unitPrice: number }[]; maintenancePaymentTerms?: { description: string; amount: number; dueDate?: string }[] }) => (await apiClient.post<QuoteResponse>('/api/quotes', body)).data
export const getPaymentsForTerm = (termId: number) => getList<PaymentResponse>(`/api/payment-terms/${termId}/payments`)
export const createPaymentRecord = async (termId: number, body: { amount: number; method: string; transactionReference?: string }) => (await apiClient.post<PaymentResponse>(`/api/payment-terms/${termId}/payments`, body)).data
export const getInvoices = () => getList<InvoiceResponse>('/api/invoices')
export const getInvoicePdf = async (id: number) => (await apiClient.get<Blob>(`/api/invoices/${id}/pdf`, { responseType: 'blob' })).data

export const getInterventions = (status?: string) => getList<InterventionResponse>(status ? `/api/interventions?status=${encodeURIComponent(status)}` : '/api/interventions')
export const getIntervention = async (id: number) => (await apiClient.get<InterventionResponse>(`/api/interventions/${id}`)).data
export const updateInterventionStatus = async (id: number, status: string, completionReport?: string, correctionNote?: string) => (await apiClient.patch<InterventionResponse>(`/api/interventions/${id}/status`, { status, completionReport, correctionNote })).data
export const getInterventionPhotos = (id: number) => getList<InterventionPhotoResponse>(`/api/interventions/${id}/photos`)
export const getInterventionPhotoContent = async (id: number, photoId: number) => (await apiClient.get<Blob>(`/api/interventions/${id}/photos/${photoId}/content`, { responseType: 'blob' })).data
export const uploadInterventionPhoto = async (id: number, file: File) => { const body = new FormData(); body.append('file', file); return (await apiClient.post<InterventionPhotoResponse>(`/api/interventions/${id}/photos`, body)).data }

export const getInventoryItems = () => getList<InventoryItemResponse>('/api/inventory/items')
export const getMaterialRequests = (interventionId?: number) => getList<MaterialRequestResponse>(interventionId ? `/api/inventory/material-requests?interventionId=${interventionId}` : '/api/inventory/material-requests')
export const createMaterialRequest = async (body: { interventionId: number; lines: { itemId: number; quantity: number }[]; note?: string }) => (await apiClient.post<MaterialRequestResponse>('/api/inventory/material-requests', body)).data

export const updateProfile = async (body: { name: string; phoneNumber?: string | null }) => (await apiClient.put<UserResponse>('/api/auth/me', body)).data
export const changeUserRole = async (id: number, role: UserRole) => (await apiClient.patch<UserResponse>(`/api/users/${id}/role`, { role })).data
