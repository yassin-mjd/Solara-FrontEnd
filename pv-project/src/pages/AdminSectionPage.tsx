import { ArrowRight, BarChart3, Download, PackageOpen, UsersRound } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { displayDate, displayEnum, getAdminInventoryItems, getAdminInvoices, getAdminProjects, getAdminRequests, getAdminUsers, type CustomerRequestResponse, type InventoryItemResponse, type InvoiceResponse, type ProjectResponse } from '../api/adminData'
import { getApiErrorMessage } from '../api/errors'
import { InstallationTypesChart, ProjectStatusChart, RevenueChart } from '../components/charts/AnalyticsCharts'
import RequestsTable from '../components/dashboard/RequestsTable'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import { buildInstallationTypeData, buildProjectStatusData, buildRevenueData, toRequestRecord, type RequestRecord } from '../data/adminDashboard'
import { adminNavigation } from '../data/navigation'
import type { UserResponse } from '../api/types'
import '../styles/dashboard.css'

type RecordRow = { id: string; name: string; detail: string; value: string; status: string }
type SummaryItem = { label: string; value: string }
type SectionData = {
  users?: UserResponse[]
  requests?: CustomerRequestResponse[]
  projects?: ProjectResponse[]
  invoices?: InvoiceResponse[]
  inventory?: InventoryItemResponse[]
}
type PageState = { section: string; status: 'loading' } | { section: string; status: 'error'; message: string } | { section: string; status: 'ready'; data: SectionData }

const sectionCopy: Record<string, string> = {
  users: 'Manage teammates and their access to the Solara workspace.',
  clients: 'Customer accounts currently stored in the platform.',
  requests: 'Requests currently stored in the platform.',
  projects: 'Projects currently stored in the platform.',
  quotations: 'Quotation records available through the Commercial API.',
  payments: 'Payment records and invoices currently available through the Commercial API.',
  inventory: 'Equipment quantities currently stored in the inventory service.',
  reports: 'Analytics calculated from records returned by the platform APIs.',
  settings: 'Workspace display preferences for this browser session.',
}

function SettingsPanel() {
  const [preferences, setPreferences] = useState({ updates: true, compactTables: false })
  const options = [
    { key: 'updates' as const, title: 'Project updates', description: 'Show project milestone activity in your workspace.' },
    { key: 'compactTables' as const, title: 'Compact tables', description: 'Use tighter rows when scanning request lists.' },
  ]
  return <Panel title="Workspace preferences" subtitle="These preferences are local to this browser session." className="settings-panel"><div className="settings-options">{options.map((option) => <div className="settings-option" key={option.key}><div><strong>{option.title}</strong><p>{option.description}</p></div><button className={`toggle-switch ${preferences[option.key] ? 'is-on' : ''}`} type="button" role="switch" aria-checked={preferences[option.key]} aria-label={option.title} onClick={() => setPreferences((current) => ({ ...current, [option.key]: !current[option.key] }))}><span /></button></div>)}</div></Panel>
}

function loadSection(section: string): Promise<SectionData> {
  if (section === 'users' || section === 'clients') return getAdminUsers().then((users) => ({ users }))
  if (section === 'requests') return Promise.all([getAdminRequests(), getAdminUsers()]).then(([requests, users]) => ({ requests, users }))
  if (section === 'projects') return Promise.all([getAdminProjects(), getAdminUsers()]).then(([projects, users]) => ({ projects, users }))
  if (section === 'payments') return getAdminInvoices().then((invoices) => ({ invoices }))
  if (section === 'inventory') return getAdminInventoryItems().then((inventory) => ({ inventory }))
  if (section === 'reports') return Promise.all([getAdminRequests(), getAdminProjects(), getAdminInvoices()]).then(([requests, projects, invoices]) => ({ requests, projects, invoices }))
  return Promise.resolve({})
}

function buildRows(section: string, data: SectionData): RecordRow[] {
  const usersById = new Map((data.users ?? []).map((user) => [user.id, user]))
  if (section === 'users') return (data.users ?? []).map((user) => ({ id: String(user.id), name: user.name, detail: user.email, value: displayEnum(user.role), status: user.active ? 'Active' : 'Inactive' }))
  if (section === 'clients') return (data.users ?? []).filter((user) => user.role === 'CLIENT').map((user) => ({ id: String(user.id), name: user.name, detail: [user.email, user.phoneNumber].filter(Boolean).join(' · '), value: user.phoneNumber ? 'Contact on file' : 'No phone number', status: user.active ? 'Active' : 'Inactive' }))
  if (section === 'requests') return (data.requests ?? []).map((request) => ({ id: String(request.id), name: usersById.get(request.clientId)?.name ?? `Client #${request.clientId}`, detail: `${displayEnum(request.requestType)} · ${request.city}`, value: displayDate(request.createdAt), status: displayEnum(request.status) }))
  if (section === 'projects') return (data.projects ?? []).map((project) => ({ id: String(project.id), name: project.name, detail: `${displayEnum(project.projectType)} · ${usersById.get(project.clientId)?.name ?? `Client #${project.clientId}`}`, value: `${displayDate(project.plannedStartDate)} – ${displayDate(project.plannedEndDate)}`, status: displayEnum(project.status) }))
  if (section === 'payments') return (data.invoices ?? []).map((invoice) => ({ id: String(invoice.id), name: invoice.invoiceNumber, detail: `Client #${invoice.clientId} · ${displayEnum(invoice.paymentMethod)}`, value: `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(invoice.amount)} ${invoice.currency}`, status: 'Confirmed' }))
  if (section === 'inventory') return (data.inventory ?? []).map((item) => ({ id: String(item.id), name: item.name, detail: `${item.sku} · ${displayEnum(item.category)}`, value: `${item.quantityAvailable} ${displayEnum(item.unit)} available`, status: item.lowStock ? 'Low stock' : item.active ? 'In stock' : 'Inactive' }))
  return []
}

function buildSummary(section: string, data: SectionData): SummaryItem[] {
  const users = data.users ?? []
  const requests = data.requests ?? []
  const projects = data.projects ?? []
  const invoices = data.invoices ?? []
  const inventory = data.inventory ?? []
  if (section === 'users') return [{ label: 'User accounts', value: String(users.length) }, { label: 'Project managers', value: String(users.filter((user) => user.role === 'PROJECT_MANAGER').length) }]
  if (section === 'clients') return [{ label: 'Client accounts', value: String(users.filter((user) => user.role === 'CLIENT').length) }, { label: 'Active clients', value: String(users.filter((user) => user.role === 'CLIENT' && user.active).length) }]
  if (section === 'requests') return [{ label: 'Requests', value: String(requests.length) }, { label: 'Awaiting completion', value: String(requests.filter((request) => !['CANCELLED', 'CONVERTED_TO_PROJECT'].includes(request.status)).length) }]
  if (section === 'projects') return [{ label: 'Projects', value: String(projects.length) }, { label: 'In progress', value: String(projects.filter((project) => project.status === 'IN_PROGRESS').length) }]
  if (section === 'payments') return [{ label: 'Issued invoices', value: String(invoices.length) }, { label: 'Payment ledger entries', value: 'Not available in API' }]
  if (section === 'inventory') return [{ label: 'Active items', value: String(inventory.filter((item) => item.active).length) }, { label: 'Low stock items', value: String(inventory.filter((item) => item.active && item.lowStock).length) }]
  if (section === 'reports') return [{ label: 'Requests analyzed', value: String(requests.length) }, { label: 'Projects analyzed', value: String(projects.length) }, { label: 'Invoices analyzed', value: String(invoices.length) }]
  return []
}

function exportRows(rows: RecordRow[], section: string) {
  const csv = [['Record', 'Details', 'Value', 'Status'], ...rows.map((row) => [row.name, row.detail, row.value, row.status])]
    .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `admin-${section}.csv`
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function AdminSectionPage() {
  const { section = '' } = useParams()
  const query = useOutletContext<string>()
  const currentNav = adminNavigation.find((item) => item.path === `/admin/${section}`)
  const title = currentNav?.label ?? 'Workspace'
  const SectionIcon = currentNav?.icon ?? UsersRound
  const [state, setState] = useState<PageState>({ section, status: 'loading' })

  const reload = useCallback(async () => {
    if (section === 'settings' || section === 'quotations') {
      setState({ section, status: 'ready', data: {} })
      return
    }
    setState({ section, status: 'loading' })
    try {
      setState({ section, status: 'ready', data: await loadSection(section) })
    } catch (error) {
      setState({ section, status: 'error', message: getApiErrorMessage(error, 'We could not load this section from the API.') })
    }
  }, [section])

  useEffect(() => {
    let active = true
    void loadSection(section).then((data) => {
      if (active) setState({ section, status: 'ready', data })
    }).catch((error: unknown) => {
      if (active) setState({ section, status: 'error', message: getApiErrorMessage(error, 'We could not load this section from the API.') })
    })
    return () => { active = false }
  }, [section])

  const currentState = state.section === section ? state : { section, status: 'loading' as const }
  const data = currentState.status === 'ready' ? currentState.data : {}
  const records = buildRows(section, data)
  const summary = buildSummary(section, data)
  const requests = (data.requests ?? []).map((request) => toRequestRecord(request, new Map((data.users ?? []).map((user) => [user.id, user])))) as RequestRecord[]

  return (
    <div className="dashboard-page section-page">
      <div className="section-breadcrumb"><Link to="/admin">Overview</Link><span>/</span><strong>{title}</strong></div>
      <div className="section-heading">
        <div><span className="section-heading__icon"><SectionIcon size={18} /></span><h1>{title}</h1><p>{sectionCopy[section] ?? 'Workspace records and settings.'}</p></div>
        <span className={`section-preview-pill ${section === 'quotations' ? 'section-preview-pill--limited' : ''}`}>{section === 'quotations' ? <PackageOpen size={14} /> : <BarChart3 size={14} />}{section === 'quotations' ? 'API list unavailable' : section === 'settings' ? 'Browser settings' : 'Live API data'}</span>
      </div>

      {currentState.status === 'loading' && <div className="dashboard-load-state" role="status">Loading {title.toLowerCase()} from the API…</div>}
      {currentState.status === 'error' && <div className="dashboard-error-state" role="alert"><strong>Could not load {title.toLowerCase()}</strong><p>{currentState.message}</p><button className="button button--primary" type="button" onClick={() => void reload()}>Try again</button></div>}

      {currentState.status === 'ready' && summary.length > 0 && <div className="section-summary-grid">{summary.map((item) => <article className="section-summary-card" key={item.label}><span>{item.label}</span><strong>{item.value}</strong><small>From connected service data</small></article>)}<article className="section-summary-card section-summary-card--tip"><span><BarChart3 size={15} /> Workspace</span><p>These totals reflect records returned by the backend.</p><Link to="/admin">Return to overview <ArrowRight size={14} /></Link></article></div>}

      {currentState.status === 'ready' && section === 'settings' && <SettingsPanel />}
      {currentState.status === 'ready' && section === 'requests' && <RequestsTable query={query} requests={requests} />}
      {currentState.status === 'ready' && section === 'reports' && <div className="charts-grid section-charts"><RevenueChart data={buildRevenueData(data.invoices ?? [], data.requests ?? [])} /><ProjectStatusChart data={buildProjectStatusData(data.projects ?? [])} /><InstallationTypesChart data={buildInstallationTypeData(data.requests ?? [])} /></div>}
      {currentState.status === 'ready' && section === 'quotations' && <Panel title="Quotation records are not available" subtitle="No demonstration records are shown." className="section-empty"><div className="section-empty__body"><span><PackageOpen size={22} /></span><h2>The current API has no all-quotations endpoint</h2><p>It only supports retrieving quotes when a client ID is provided. Add a backend collection endpoint to show every quotation here.</p></div></Panel>}

      {currentState.status === 'ready' && records.length > 0 && section !== 'requests' && <Panel title={`Records · ${title}`} subtitle="Returned by the connected backend service" className="records-panel" action={<button className="button button--quiet button--small" type="button" onClick={() => exportRows(records, section)}><Download size={14} /> Export</button>}>
        <div className="table-scroll"><table className="requests-table section-records-table"><thead><tr><th>Record</th><th>Details</th><th>Value</th><th>Status</th></tr></thead><tbody>{records.map((record) => <tr key={record.id}><td><div className="record-name"><strong>{record.name}</strong><small>#{record.id}</small></div></td><td className="request-installation">{record.detail}</td><td>{record.value}</td><td><StatusBadge status={record.status} /></td></tr>)}</tbody></table></div>
      </Panel>}
      {currentState.status === 'ready' && ['users', 'clients', 'projects', 'payments', 'inventory'].includes(section) && records.length === 0 && <Panel title={`No ${title.toLowerCase()} yet`} subtitle="No records were returned by the backend." className="section-empty"><div className="section-empty__body"><span><PackageOpen size={22} /></span><h2>Nothing to show yet</h2><p>Records will appear when they are created and saved in the platform.</p></div></Panel>}
      {currentState.status === 'ready' && section !== 'users' && section !== 'clients' && section !== 'requests' && section !== 'projects' && section !== 'quotations' && section !== 'payments' && section !== 'inventory' && section !== 'reports' && section !== 'settings' && <Panel title="Workspace" subtitle="Choose a supported section from the navigation." className="section-empty"><div className="section-empty__body"><span><PackageOpen size={22} /></span><h2>No section is selected</h2><Link className="button button--primary" to="/admin">Back to overview</Link></div></Panel>}
    </div>
  )
}
