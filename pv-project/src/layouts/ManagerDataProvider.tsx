import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getApiErrorMessage } from '../api/errors'
import { getInterventionPhotos, getInterventions, getProjectMilestones, getProjectProgressData, getProjectTasks, getProjects, getQuotesByClient, getRequests } from '../api/business'
import { useAuth } from '../contexts/useAuth'
import { ManagerDataContext, type ManagerDataValue, type ManagerProjectRecord } from '../contexts/ManagerDataContext'

async function loadManagerPortfolio(userId: number) {
  const [requestRows, projectRows, interventionRows] = await Promise.all([getRequests(), getProjects(), getInterventions()])
  const projectRecords = await Promise.all(projectRows.map(async (project): Promise<ManagerProjectRecord> => {
    const [progress, tasks, milestones] = await Promise.all([getProjectProgressData(project.id), getProjectTasks(project.id), getProjectMilestones(project.id)])
    return { ...project, progress, tasks, milestones }
  }))
  const interventionsWithPhotos = await Promise.all(interventionRows.map(async (intervention) => ({ ...intervention, photos: await getInterventionPhotos(intervention.id).catch(() => []) })))
  const assignedRequestRows = requestRows.filter((item) => item.assignedProjectManagerId === userId)
  const visibleRequestIds = new Set([...assignedRequestRows.map((item) => item.id), ...projectRows.map((item) => item.requestId)])
  const clientIds = [...new Set([...assignedRequestRows.map((item) => item.clientId), ...projectRows.map((item) => item.clientId)])]
  const quoteResults = await Promise.allSettled(clientIds.map((id) => getQuotesByClient(id)))
  const quoteRows = quoteResults.flatMap((result) => result.status === 'fulfilled' ? result.value : [])
  return { requestRows, projectRecords, interventionRows: interventionsWithPhotos, quotations: quoteRows.filter((quote, index, all) => visibleRequestIds.has(quote.requestId) && all.findIndex((row) => row.id === quote.id) === index), quotationsUnavailable: quoteResults.some((result) => result.status === 'rejected') }
}

export function ManagerDataProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const user = session?.user
  const [requests, setRequests] = useState<ManagerDataValue['requests']>([])
  const [projects, setProjects] = useState<ManagerProjectRecord[]>([])
  const [interventions, setInterventions] = useState<ManagerDataValue['interventions']>([])
  const [quotations, setQuotations] = useState<ManagerDataValue['quotations']>([])
  const [quotationsUnavailable, setQuotationsUnavailable] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
    if (!user) { setError('Sign in again to load your assigned portfolio.'); setLoading(false); return }
    setLoading(true); setError('')
    try {
      const data = await loadManagerPortfolio(user.id)
      setRequests(data.requestRows); setProjects(data.projectRecords); setInterventions(data.interventionRows); setQuotations(data.quotations); setQuotationsUnavailable(data.quotationsUnavailable)
    } catch (cause) { setError(getApiErrorMessage(cause, 'Your assigned project records could not be loaded.')) }
    finally { setLoading(false) }
  }, [user])
  useEffect(() => {
    if (!user) return
    let active = true
    void loadManagerPortfolio(user.id).then((data) => {
      if (active) { setRequests(data.requestRows); setProjects(data.projectRecords); setInterventions(data.interventionRows); setQuotations(data.quotations); setQuotationsUnavailable(data.quotationsUnavailable); setError(''); setLoading(false) }
    }).catch((cause: unknown) => { if (active) { setError(getApiErrorMessage(cause, 'Your assigned project records could not be loaded.')); setLoading(false) } })
    return () => { active = false }
  }, [user])
  const value = useMemo<ManagerDataValue | null>(() => user && !error && !loading || user && projects.length + requests.length + interventions.length > 0 ? { user, requests, projects, interventions, quotations, quotationsUnavailable, loading, error, reload } : null, [user, requests, projects, interventions, quotations, quotationsUnavailable, loading, error, reload])
  if (!user) return <main className="dashboard-error-state" role="alert"><strong>Project manager data unavailable</strong><p>Sign in again to load your assigned portfolio.</p></main>
  if (loading && !value) return <main className="route-loading"><span />Loading your live project portfolio…</main>
  if (error && !value) return <main className="dashboard-error-state" role="alert"><strong>Project manager records are unavailable</strong><p>{error}</p><button className="button button--primary" type="button" onClick={() => void reload()}>Try again</button></main>
  return value ? <ManagerDataContext.Provider value={value}>{children}</ManagerDataContext.Provider> : null
}
