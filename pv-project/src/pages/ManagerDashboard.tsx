import { Activity, AlertTriangle, BriefcaseBusiness, CalendarDays, ClipboardList, FileCheck2, UsersRound } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import MetricCard from '../components/ui/MetricCard'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import { displayDate, displayEnum } from '../api/adminData'
import { useManagerData } from '../contexts/ManagerDataContext'
import type { Metric } from '../data/adminDashboard'
import '../styles/dashboard.css'
import '../styles/projectManager.css'

export default function ManagerDashboard() {
  const query = useOutletContext<string>()
  const { user, requests, projects, interventions, quotations, quotationsUnavailable } = useManagerData()
  const today = new Date().toISOString().slice(0, 10)
  const openRequests = requests.filter((row) => !['CANCELLED', 'CONVERTED_TO_PROJECT'].includes(row.status))
  const activeProjects = projects.filter((row) => !['COMPLETED', 'CANCELLED'].includes(row.status))
  const pendingQuotes = quotations.filter((row) => ['DRAFT', 'SENT_TO_CLIENT'].includes(row.status))
  const awaitingApproval = quotations.filter((row) => row.status === 'SENT_TO_CLIENT')
  const unpaidTerms = quotations.flatMap((quote) => quote.paymentTerms).filter((term) => ['PENDING', 'PARTIALLY_PAID'].includes(term.status))
  const delayedProjects = activeProjects.filter((row) => row.plannedEndDate < today)
  const metrics: Metric[] = [
    { label: 'Assigned requests', value: String(openRequests.length), note: 'Open requests in your scope', icon: ClipboardList, tone: 'blue' },
    { label: 'Active projects', value: String(activeProjects.length), note: 'Projects not closed or cancelled', icon: BriefcaseBusiness, tone: 'green' },
    { label: 'Pending quotations', value: String(pendingQuotes.length), note: quotationsUnavailable ? 'Quote query partly unavailable' : 'Draft or awaiting client', icon: FileCheck2, tone: 'gold' },
    { label: 'Client approvals', value: String(awaitingApproval.length), note: 'Quotations sent to clients', icon: UsersRound, tone: 'mint' },
    { label: 'Open payment terms', value: String(unpaidTerms.length), note: 'Payment records are managed separately', icon: Activity, tone: 'rose' },
    { label: 'Delayed projects', value: String(delayedProjects.length), note: 'Past planned end date', icon: AlertTriangle, tone: 'forest' },
  ]
  const search = query.trim().toLowerCase()
  const visibleProjects = projects.filter((project) => !search || `${project.name} ${project.id} ${project.status}`.toLowerCase().includes(search))
  const recent = [...requests.map((item) => ({ kind: 'Request', id: `Request #${item.id}`, date: item.updatedAt })), ...projects.map((item) => ({ kind: 'Project', id: item.name, date: item.updatedAt })), ...interventions.map((item) => ({ kind: 'Intervention', id: item.title, date: item.updatedAt }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  const upcoming = [
    ...requests.filter((row) => row.siteVisitScheduledAt && row.siteVisitScheduledAt.slice(0, 10) >= today).map((row) => ({ label: `Site visit · Request #${row.id}`, date: row.siteVisitScheduledAt as string, href: '/manager/technical-studies' })),
    ...projects.filter((row) => row.plannedEndDate >= today && !['COMPLETED', 'CANCELLED'].includes(row.status)).map((row) => ({ label: `Project deadline · ${row.name}`, date: row.plannedEndDate, href: '/manager/tracking' })),
  ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5)
  const months = Array.from({ length: 6 }, (_, index) => { const date = new Date(); date.setMonth(date.getMonth() - (5 - index), 1); const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; return { label: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date), key, count: projects.filter((project) => project.createdAt.slice(0, 7) === key).length } })
  const maxProjects = Math.max(1, ...months.map((month) => month.count))
  const techLoad = new Map<number, number>()
  projects.flatMap((project) => project.tasks).forEach((task) => { if (task.assignedTechnicianId) techLoad.set(task.assignedTechnicianId, (techLoad.get(task.assignedTechnicianId) ?? 0) + 1) })
  const workQueue = requests.filter((row) => !['CANCELLED', 'CONVERTED_TO_PROJECT'].includes(row.status)).slice(0, 5)

  return <div className="dashboard-page manager-dashboard">
    <div className="page-heading manager-page-heading"><div><h1>Project delivery overview</h1><p>Assigned requests, projects and interventions for {user.name}.</p></div><div className="page-heading__right"><span className="current-date">{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</span><Link className="button button--outline" to="/manager/requests"><ClipboardList size={15} /> Review requests</Link></div></div>
    <section className="metric-grid" aria-label="Project manager key performance indicators">{metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}</section>
    {quotationsUnavailable && <p className="manager-live-note" role="status">Some client quotation queries were not available for this account. Shown quotations are the records returned by the documented client-scoped API.</p>}
    <section className="manager-workflow-strip" aria-label="Project workflow rules"><div className="manager-workflow-strip__intro"><span className="workflow-kicker">Workflow</span><strong>Move work through the recorded gates</strong><small>Current statuses come from the project services.</small></div><div className="manager-workflow-rule"><span className="workflow-rule-icon">01</span><div><strong>Installation projects</strong><p>Study → quotation → client approval → verified 20% advance → activation → work → validation → remaining balance</p></div></div><div className="manager-workflow-rule manager-workflow-rule--service"><span className="workflow-rule-icon">02</span><div><strong>Maintenance requests</strong><p>Approved service scope → intervention → report → manager validation. No automatic 20/80 payment rule.</p></div></div></section>
    <section className="dashboard-content-grid manager-main-content">
      <Panel title="Projects progress overview" subtitle="Task and milestone progress returned by Project-Service" className="manager-workspace-panel"><div className="manager-project-list">{visibleProjects.slice(0, 6).map((project) => <article className="manager-project-row" key={project.id}><div><strong>{project.name}</strong><small>Project #{project.id} · {displayEnum(project.projectType)}</small></div><div className="manager-progress-track"><span style={{ width: `${project.progress.completionPercentage}%` }} /></div><strong>{project.progress.completionPercentage}%</strong><StatusBadge status={displayEnum(project.status)} /></article>)}</div>{!visibleProjects.length && <p className="manager-empty-state">No projects returned for your account.</p>}<Link className="manager-panel-link" to="/manager/tracking">Open project tracking</Link></Panel>
      <Panel title="Requests requiring attention" subtitle="Live requests in your manager scope" className="manager-workspace-panel"><div className="manager-attention-list">{workQueue.map((request) => <Link to="/manager/requests" className="manager-attention-item" key={request.id}><span><strong>Request #{request.id}</strong><small>{request.city} · {displayEnum(request.requestType)}</small></span><StatusBadge status={displayEnum(request.status)} /></Link>)}</div>{!workQueue.length && <p className="manager-empty-state">No open requests require attention.</p>}</Panel>
    </section>
    <section className="dashboard-content-grid manager-secondary-content">
      <Panel title="Upcoming visits and deadlines" subtitle="Scheduled visit and project dates in the API records" className="manager-workspace-panel"><div className="manager-upcoming-list">{upcoming.map((item) => <Link to={item.href} key={`${item.label}-${item.date}`}><CalendarDays size={16} /><span><strong>{item.label}</strong><small>{displayDate(item.date)}</small></span><StatusBadge status="Scheduled" /></Link>)}</div>{!upcoming.length && <p className="manager-empty-state">No future site visits or project deadlines are recorded.</p>}</Panel>
      <Panel title="Technician workload" subtitle="Task counts by assigned technician ID; names require a directory API" className="manager-workspace-panel"><div className="manager-workload-list">{[...techLoad.entries()].sort((a, b) => b[1] - a[1]).map(([id, count]) => <div key={id}><span>Technician #{id}</span><strong>{count} assigned task{count === 1 ? '' : 's'}</strong></div>)}</div>{!techLoad.size && <p className="manager-empty-state">No technician-assigned tasks are returned in your projects.</p>}</Panel>
    </section>
    <section className="dashboard-content-grid manager-secondary-content"><Panel title="Monthly project performance" subtitle="New projects by creation month, calculated from saved backend timestamps" className="manager-workspace-panel"><div className="manager-month-bars">{months.map((month) => <div key={month.key}><span style={{ height: `${Math.max(3, month.count / maxProjects * 100)}%` }} title={`${month.count} projects`} /><small>{month.label}</small><strong>{month.count}</strong></div>)}</div></Panel><Panel title="Recently updated records" subtitle="Latest request, project and intervention update timestamps" className="manager-workspace-panel"><div className="manager-recent-list">{recent.map((row) => <div key={`${row.kind}-${row.id}`}><span><strong>{row.id}</strong><small>{row.kind}</small></span><time>{displayDate(row.date)}</time></div>)}</div>{!recent.length && <p className="manager-empty-state">No recent records returned by the backend.</p>}</Panel></section>
    <footer className="dashboard-footer"><span>Live project portfolio</span><span>Counts and dates reflect records returned for your account.</span><Link to="/manager/validation">Review interventions</Link></footer>
  </div>
}
