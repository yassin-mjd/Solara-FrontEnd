import { ArrowDownToLine, ArrowUpRight } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { getAdminInterventions, getAdminInvoices, getAdminProjects, getAdminRequests, getAdminUsers, getProjectProgress, type InterventionResponse } from '../api/adminData'
import { getApiErrorMessage } from '../api/errors'
import { useAuth } from '../contexts/useAuth'
import { buildInstallationTypeData, buildMetrics, buildProjectStatusData, buildRevenueData, toProjectRecord, toRequestRecord, type Metric, type ProjectRecord, type RequestRecord } from '../data/adminDashboard'
import { ManagerActivityPanel, RecentProjectsPanel, UpcomingActivitiesPanel, type UpcomingActivity } from '../components/dashboard/ActivityPanels'
import RequestsTable from '../components/dashboard/RequestsTable'
import { InstallationTypesChart, MonthlyRequestsChart, ProjectStatusChart, RevenueChart } from '../components/charts/AnalyticsCharts'
import MetricCard from '../components/ui/MetricCard'
import '../styles/dashboard.css'

type DashboardData = {
  metrics: Metric[]
  revenue: ReturnType<typeof buildRevenueData>
  projectStatuses: ReturnType<typeof buildProjectStatusData>
  installationTypes: ReturnType<typeof buildInstallationTypeData>
  requests: RequestRecord[]
  projects: ProjectRecord[]
  upcomingActivities: UpcomingActivity[]
  managerCount: number
}

type LoadState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: DashboardData }

function asDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

async function loadDashboardData(): Promise<DashboardData> {
  const [users, requests, projects, invoices, interventions] = await Promise.all([
    getAdminUsers(),
    getAdminRequests(),
    getAdminProjects(),
    getAdminInvoices(),
    getAdminInterventions(),
  ])
  const usersById = new Map(users.map((user) => [user.id, user]))
  const recentProjects = [...projects].sort((left, right) => asDate(right.updatedAt) - asDate(left.updatedAt)).slice(0, 3)
  const projectsWithProgress = await Promise.all(recentProjects.map(async (project) => {
    try {
      const progress = await getProjectProgress(project.id)
      return toProjectRecord(project, usersById, progress.completionPercentage)
    } catch {
      return toProjectRecord(project, usersById, null)
    }
  }))
  const now = new Date()
  const upcomingActivities = interventions
    .filter((intervention) => ['PLANNED', 'SCHEDULED'].includes(intervention.status) && asDate(intervention.scheduledStartAt) >= now.getTime())
    .sort((left, right) => asDate(left.scheduledStartAt) - asDate(right.scheduledStartAt))
    .slice(0, 4)
    .map((intervention: InterventionResponse) => ({
      id: intervention.id,
      title: intervention.title,
      location: `Project #${intervention.projectId}`,
      scheduledAt: intervention.scheduledStartAt,
      type: intervention.type,
    }))

  return {
    metrics: buildMetrics(users, requests, projects, invoices, now),
    revenue: buildRevenueData(invoices, requests, now),
    projectStatuses: buildProjectStatusData(projects),
    installationTypes: buildInstallationTypeData(requests),
    requests: [...requests].sort((left, right) => asDate(right.createdAt) - asDate(left.createdAt)).slice(0, 8).map((request) => toRequestRecord(request, usersById)),
    projects: projectsWithProgress,
    upcomingActivities,
    managerCount: users.filter((user) => user.role === 'PROJECT_MANAGER').length,
  }
}

function exportOverview(metrics: Metric[]) {
  const rows = [['Metric', 'Database value'], ...metrics.map((metric) => [metric.label, metric.value])]
  const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'admin-overview.csv'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function AdminDashboard() {
  const query = useOutletContext<string>()
  const { session } = useAuth()
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const currentDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  const firstName = session?.user.name.trim().split(/\s+/)[0] || 'Admin'

  const reload = useCallback(async () => {
    setState({ status: 'loading' })
    try {
      setState({ status: 'ready', data: await loadDashboardData() })
    } catch (error) {
      setState({ status: 'error', message: getApiErrorMessage(error, 'We could not load the live dashboard data.') })
    }
  }, [])

  useEffect(() => {
    let active = true
    void loadDashboardData().then((data) => {
      if (active) setState({ status: 'ready', data })
    }).catch((error: unknown) => {
      if (active) setState({ status: 'error', message: getApiErrorMessage(error, 'We could not load the live dashboard data.') })
    })
    return () => { active = false }
  }, [])

  if (state.status === 'loading') {
    return <div className="dashboard-page"><div className="dashboard-load-state" role="status">Loading live dashboard data from the API…</div></div>
  }

  if (state.status === 'error') {
    return <div className="dashboard-page"><div className="dashboard-error-state" role="alert"><strong>Live dashboard data is unavailable</strong><p>{state.message}</p><button className="button button--primary" type="button" onClick={() => void reload()}>Try again</button></div></div>
  }

  const data = state.data
  return (
    <div className="dashboard-page">

      <div className="page-heading">
        <div>
          <h1>Solar operations overview</h1>
          <p>Projects, requests and payments for {firstName}’s workspace.</p>
        </div>
        <div className="page-heading__right"><span className="current-date">{currentDate}</span><button type="button" className="button button--outline" onClick={() => exportOverview(data.metrics)}><ArrowDownToLine size={16} /> Download report</button></div>
      </div>

      <section className="metric-grid" aria-label="Key performance indicators">
        {data.metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
      </section>

      <section className="charts-grid charts-grid--primary" aria-label="Business analytics">
        <RevenueChart data={data.revenue} />
        <ProjectStatusChart data={data.projectStatuses} />
      </section>

      <section className="charts-grid charts-grid--secondary" aria-label="Requests and installation analytics">
        <MonthlyRequestsChart data={data.revenue} />
        <InstallationTypesChart data={data.installationTypes} />
      </section>

      <section className="dashboard-content-grid">
        <RequestsTable query={query} requests={data.requests} />
        <RecentProjectsPanel projects={data.projects} />
      </section>

      <section className="dashboard-content-grid dashboard-content-grid--bottom">
        <ManagerActivityPanel managerCount={data.managerCount} />
        <UpcomingActivitiesPanel activities={data.upcomingActivities} />
      </section>

      <footer className="dashboard-footer"><span>© {new Date().getFullYear()} Solara Energy</span><span>Building a brighter future, one project at a time.</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Back to top <ArrowUpRight size={13} /></a></footer>
    </div>
  )
}
