import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getApiErrorMessage } from '../api/errors'
import { displayDate, displayEnum } from '../api/adminData'
import { createRequest, getInvoices, getPaymentsForTerm, getProjectMilestones, getProjectProgressData, getProjectTasks, getProjects, getQuotesByClient, getRequestHistory, getRequests, updateProfile, updateQuoteStatus } from '../api/business'
import { useAuth } from '../contexts/useAuth'
import { ClientDataContext, type ClientDataValue } from '../contexts/ClientDataContext'
import type { ClientInvoice, ClientPayment, ClientProfile, ClientProject, ClientQuotation, ClientRequest } from '../data/client'
import type { UserResponse } from '../api/types'

type ClientDataset = Omit<ClientDataValue, 'loading' | 'error' | 'reload' | 'createRequest' | 'updateQuotationStatus' | 'updateProfile'>

const installationLabels: Record<string, ClientRequest['installationType']> = {
  SOLAR_GRID_INJECTION: 'Grid injection',
  HYBRID_WITH_BATTERIES: 'Hybrid + battery',
  SOLAR_PUMPING: 'Water pumping',
  RESIDENTIAL_SOLAR: 'Residential solar',
  INDUSTRIAL_TERTIARY_SOLAR: 'Commercial',
  SOLAR_EV_CHARGING_STATIONS: 'EV charging',
}

const labelToInstallationType: Record<string, string> = {
  'Residential solar': 'RESIDENTIAL_SOLAR',
  'Grid injection': 'SOLAR_GRID_INJECTION',
  'Hybrid + battery': 'HYBRID_WITH_BATTERIES',
  Commercial: 'INDUSTRIAL_TERTIARY_SOLAR',
  'Water pumping': 'SOLAR_PUMPING',
  'EV charging': 'SOLAR_EV_CHARGING_STATIONS',
}

function profileFromUser(user: UserResponse): ClientProfile {
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'CL'
  return { id: String(user.id), name: user.name, initials, email: user.email, phone: user.phoneNumber ?? '', address: 'Not provided by profile API', city: '', region: '', clientSince: '' }
}

function requestStatus(status: string) {
  return ({
    SUBMITTED: 'Under review',
    ASSIGNED_TO_PROJECT_MANAGER: 'Assigned to project manager',
    TECHNICAL_STUDY_IN_PROGRESS: 'Study in progress',
    SITE_VISIT_SCHEDULED: 'Site visit booked',
    TECHNICAL_STUDY_COMPLETED: 'Study completed',
    CANCELLED: 'Cancelled',
    CONVERTED_TO_PROJECT: 'Converted to project',
  } as Record<string, string>)[status] ?? displayEnum(status)
}

function quoteStatus(status: string) {
  return ({ DRAFT: 'Draft', SENT_TO_CLIENT: 'Pending client', ACCEPTED: 'Accepted', REJECTED: 'Rejected', CANCELLED: 'Cancelled' } as Record<string, string>)[status] ?? displayEnum(status)
}

function projectStatus(status: string) {
  return ({ PLANNED: 'Planning', IN_PROGRESS: 'In progress', ON_HOLD: 'On hold', COMPLETED: 'Completed', CANCELLED: 'Cancelled' } as Record<string, string>)[status] ?? displayEnum(status)
}

async function loadClientDataset(user: UserResponse): Promise<ClientDataset> {
  const [requestDtos, projectDtos, quoteDtos, invoiceDtos] = await Promise.all([
    getRequests(),
    getProjects(),
    getQuotesByClient(user.id),
    getInvoices(),
  ])
  const [histories, projectDetails, paymentLists] = await Promise.all([
    Promise.all(requestDtos.map(async (request) => {
      try { return await getRequestHistory(request.id) } catch { return [] }
    })),
    Promise.all(projectDtos.map(async (project) => {
      const [progress, milestones] = await Promise.all([getProjectProgressData(project.id), getProjectMilestones(project.id)])
      const tasks = await getProjectTasks(project.id)
      return { projectId: project.id, progress, milestones, tasks }
    })),
    Promise.all(quoteDtos.flatMap((quote) => quote.paymentTerms.map(async (term) => {
      try { return { termId: term.id, payments: await getPaymentsForTerm(term.id) } } catch { return { termId: term.id, payments: [] } }
    }))),
  ])

  const projectByRequest = new Map(projectDtos.map((project) => [project.requestId, project]))
  const quoteByRequest = new Map(quoteDtos.map((quote) => [quote.requestId, quote]))
  const requestDtosById = new Map(requestDtos.map((request) => [request.id, request]))
  const requestModels: ClientRequest[] = requestDtos.map((request, index) => {
    const history = histories[index] ?? []
    return {
      id: String(request.id),
      clientId: String(request.clientId),
      kind: request.requestType === 'MAINTENANCE' ? 'Maintenance' : 'Installation',
      installationType: request.installationType ? installationLabels[request.installationType] : undefined,
      system: request.estimatedCapacityKw ? `${request.estimatedCapacityKw} kW` : displayEnum(request.installationType ?? request.requestType),
      location: request.city,
      siteAddress: request.siteAddress ?? request.city,
      submitted: displayDate(request.createdAt),
      status: requestStatus(request.status),
      projectId: projectByRequest.get(request.id) ? String(projectByRequest.get(request.id)?.id) : undefined,
      quotationId: quoteByRequest.get(request.id)?.quoteNumber,
      summary: request.description,
      history: history.map((event) => ({ title: requestStatus(event.status), date: displayDate(event.changedAt), detail: event.note ?? '', done: true })),
    }
  })

  const projectDetailById = new Map(projectDetails.map((detail) => [detail.projectId, detail]))
  const projects: ClientProject[] = projectDtos.map((project) => {
    const detail = projectDetailById.get(project.id)
    const request = requestDtosById.get(project.requestId)
    const quote = quoteDtos.find((item) => item.id === project.quoteId)
    const advance = quote?.paymentTerms.find((term) => term.trigger === 'QUOTE_ACCEPTANCE')
    const kind = project.projectType === 'MAINTENANCE' ? 'Maintenance' : 'Installation'
    return {
      id: String(project.id),
      clientId: String(project.clientId),
      title: project.name,
      kind,
      currency: project.currency,
      installationType: request?.installationType ? installationLabels[request.installationType] : undefined,
      system: request?.estimatedCapacityKw ? `${request.estimatedCapacityKw} kW` : displayEnum(request?.installationType ?? project.projectType),
      location: request?.city ?? '—',
      status: projectStatus(project.status),
      progress: detail?.progress.completionPercentage ?? 0,
      due: displayDate(project.plannedEndDate),
      total: project.budgetAmount,
      quotationId: quote?.quoteNumber,
      paymentState: kind === 'Maintenance' ? 'No advance required' : advance?.status === 'PAID' ? 'Advance verified' : 'Awaiting 20% advance verification',
      milestones: (detail?.milestones ?? []).map((milestone) => ({ label: milestone.title, date: displayDate(milestone.targetDate), state: milestone.status === 'ACHIEVED' ? 'Complete' : 'Upcoming' })),
      tasks: (detail?.tasks ?? []).map((task) => ({ id: String(task.id), title: task.title, description: task.description ?? '', start: displayDate(task.plannedStartDate), due: displayDate(task.dueDate), status: displayEnum(task.status), technicianId: task.assignedTechnicianId ? String(task.assignedTechnicianId) : undefined })),
    }
  })

  const quotes: ClientQuotation[] = quoteDtos.map((quote) => {
    const request = requestDtosById.get(quote.requestId)
    return {
      id: String(quote.id),
      clientId: String(quote.clientId),
      requestId: String(quote.requestId),
      projectId: projectByRequest.get(quote.requestId) ? String(projectByRequest.get(quote.requestId)?.id) : undefined,
      kind: quote.quoteType === 'MAINTENANCE' ? 'Maintenance' : 'Installation',
      currency: quote.currency,
      total: quote.totalAmount,
      title: `${quote.quoteNumber} · ${request?.city ?? displayEnum(quote.quoteType)}`,
      status: quoteStatus(quote.status),
      lines: quote.lines.map((line) => ({ id: String(line.id), item: line.description, category: quote.quoteType === 'MAINTENANCE' ? 'Service' : 'Quote line', quantity: line.quantity, lineTotal: line.lineTotal, unitPrice: line.unitPrice })),
      created: displayDate(quote.createdAt),
      validUntil: displayDate(quote.validUntil),
      notes: quote.paymentTerms.map((term) => `${term.description}: ${term.amount} ${quote.currency}`).join(' · '),
    }
  })

  const paymentsByTerm = new Map(paymentLists.map((item) => [item.termId, item.payments]))
  const payments: ClientPayment[] = quoteDtos.flatMap((quote) => quote.paymentTerms.map((term) => {
    const records = paymentsByTerm.get(term.id) ?? []
    const confirmed = records.find((payment) => payment.status === 'CONFIRMED')
    const status = term.status === 'PAID' || confirmed ? 'Paid' : term.trigger === 'PROJECT_COMPLETION' && term.status === 'PENDING' ? 'Due after validation' : term.trigger === 'QUOTE_ACCEPTANCE' && term.status === 'PENDING' ? 'Awaiting verification' : displayEnum(term.status)
    const associatedProject = projectDtos.find((project) => project.quoteId === quote.id)
    return {
      id: confirmed ? String(confirmed.id) : `term-${term.id}`,
      clientId: String(quote.clientId),
      projectId: associatedProject ? String(associatedProject.id) : `Request #${quote.requestId}`,
      label: term.description,
      amount: confirmed?.amount ?? term.amount,
      currency: quote.currency,
      date: displayDate(confirmed?.paidAt ?? term.dueDate ?? quote.updatedAt),
      status,
      method: confirmed?.method ? displayEnum(confirmed.method) : undefined,
      note: term.trigger === 'QUOTE_ACCEPTANCE' ? 'Installation advance term; a quotation decision does not record a payment.' : term.trigger === 'PROJECT_COMPLETION' ? 'Remaining installation balance is due after manager validation.' : 'Custom payment term from the quotation.',
    }
  }))

  const projectByQuote = new Map(projectDtos.map((project) => [project.quoteId, String(project.id)]))
  const invoices: ClientInvoice[] = invoiceDtos.map((invoice) => ({ id: invoice.invoiceNumber, apiId: invoice.id, clientId: String(invoice.clientId), projectId: projectByQuote.get(invoice.quoteId) ?? `Quote #${invoice.quoteId}`, label: invoice.invoiceNumber, amount: invoice.amount, currency: invoice.currency, issued: displayDate(invoice.issuedAt), status: 'Paid', paymentId: String(invoice.paymentId) }))
  const profile = profileFromUser(user)

  return { requests: requestModels, projects, quotations: quotes, payments, invoices, reports: [], reportsUnavailable: true, profile }
}

export function ClientDataProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const user = session?.user
  const [dataset, setDataset] = useState<ClientDataset | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    if (!user) { setError('Sign in again to load your client records.'); setLoading(false); return }
    setLoading(true)
    setError('')
    try { setDataset(await loadClientDataset(user)) }
    catch (cause) { setError(getApiErrorMessage(cause, 'We could not load your records from the services.')); }
    finally { setLoading(false) }
  }, [user])

  useEffect(() => {
    let active = true
    if (!user) return () => { active = false }
    void loadClientDataset(user).then((data) => {
      if (active) { setDataset(data); setError(''); setLoading(false) }
    }).catch((cause: unknown) => {
      if (active) { setError(getApiErrorMessage(cause, 'We could not load your records from the services.')); setLoading(false) }
    })
    return () => { active = false }
  }, [user])

  const value = useMemo<ClientDataValue | null>(() => {
    if (!dataset) return null
    return {
      ...dataset,
      loading,
      error,
      reload,
      createRequest: async (request) => {
        await createRequest({ requestType: request.kind === 'Maintenance' ? 'MAINTENANCE' : 'INSTALLATION', installationType: request.installationType ? labelToInstallationType[request.installationType] : undefined, city: request.city, siteAddress: request.siteAddress, description: request.summary })
        await reload()
      },
      updateQuotationStatus: async (quotationId, status) => {
        await updateQuoteStatus(Number(quotationId), status === 'Accepted' ? 'ACCEPTED' : status === 'Rejected' ? 'REJECTED' : 'CANCELLED')
        await reload()
      },
      updateProfile: async (profile) => {
        const userResponse = await updateProfile({ name: profile.name, phoneNumber: profile.phone || null })
        setDataset((current) => current ? { ...current, profile: profileFromUser(userResponse) } : current)
      },
    }
  }, [dataset, error, loading, reload])

  if (!dataset && !user) return <main className="dashboard-error-state" role="alert"><strong>Client records are unavailable</strong><p>Sign in again to load your client records.</p></main>
  if (!dataset && loading) return <main className="route-loading"><span />Loading your live client records…</main>
  if (!dataset && error) return <main className="dashboard-error-state" role="alert"><strong>Client records are unavailable</strong><p>{error}</p><button className="button button--primary" type="button" onClick={() => void reload()}>Try again</button></main>
  return value ? <ClientDataContext.Provider value={value}>{children}</ClientDataContext.Provider> : null
}
