import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getApiErrorMessage } from '../api/errors'
import { displayDate, displayEnum, type InterventionResponse } from '../api/adminData'
import { createMaterialRequest, getInterventionPhotoContent, getInterventionPhotos, getInterventions, getInventoryItems, getMaterialRequests, getProject, getProjectTasks, updateInterventionStatus, updateProfile, updateTaskStatus, uploadInterventionPhoto, type MaterialRequestResponse, type ProjectTaskResponse } from '../api/business'
import { useAuth } from '../contexts/useAuth'
import { TechnicianDataContext, type NewMaterialRequest, type TechnicianDataValue } from '../contexts/TechnicianDataContext'
import type { PhotoAttachment, TechnicianMaterialRequest, TechnicianMission, TechnicianMissionStatus, TechnicianProfile, TechnicianReport } from '../data/technician'

type Dataset = Pick<TechnicianDataValue, 'profile' | 'missions' | 'materials' | 'reports' | 'inventory'>

function statusLabel(status: string): TechnicianMissionStatus {
  if (status === 'IN_PROGRESS') return 'In progress'
  if (status === 'PENDING_VALIDATION' || status === 'CORRECTION_REQUESTED') return 'Report submitted'
  if (status === 'VALIDATED' || status === 'COMPLETED') return 'Completed'
  if (status === 'CANCELLED') return 'Cancelled'
  return 'Assigned'
}
function requestStatus(status: string): TechnicianMaterialRequest['status'] {
  return ({ PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected', DELIVERED: 'Delivered' } as Record<string, TechnicianMaterialRequest['status']>)[status] ?? displayEnum(status) as TechnicianMaterialRequest['status']
}
function profileFromUser(user: { id: number; name: string; email: string; phoneNumber: string | null }): TechnicianProfile {
  return { id: String(user.id), name: user.name, initials: user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'TE', email: user.email, phone: user.phoneNumber ?? '' }
}
const dateOnly = (value: string) => value.slice(0, 10)
const dateTime = (value: string) => new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
const statusForTask = (task: ProjectTaskResponse) => task.status === 'COMPLETED'

async function loadDataset(user: TechnicianProfile): Promise<Dataset> {
  const [interventions, inventory, requests] = await Promise.all([getInterventions(), getInventoryItems(), getMaterialRequests()])
  const owned = interventions.filter((item) => String(item.assignedTechnicianId) === user.id)
  const [tasksByProject, projectTypes, photosByIntervention] = await Promise.all([
    Promise.all([...new Set(owned.map((item) => item.projectId))].map(async (id) => [id, await getProjectTasks(id).catch(() => [])] as const)),
    Promise.all([...new Set(owned.map((item) => item.projectId))].map(async (id) => [id, await getProject(id).catch(() => null)] as const)),
    Promise.all(owned.map(async (item) => [item.id, await getInterventionPhotos(item.id).catch(() => [])] as const)),
  ])
  const taskMap = new Map(tasksByProject)
  const projectTypeMap = new Map(projectTypes)
  const photoMap = new Map(photosByIntervention)
  const photoAttachments = await Promise.all(owned.flatMap((intervention) => (photoMap.get(intervention.id) ?? []).map(async (photo) => {
    try {
      const blob = await getInterventionPhotoContent(intervention.id, photo.id)
      return [intervention.id, { id: String(photo.id), name: photo.fileName, url: URL.createObjectURL(blob), size: photo.size } satisfies PhotoAttachment] as const
    } catch { return [intervention.id, { id: String(photo.id), name: photo.fileName, url: photo.downloadUrl, size: photo.size } satisfies PhotoAttachment] as const }
  })))
  const photosById = new Map<number, PhotoAttachment[]>()
  photoAttachments.forEach(([id, photo]) => photosById.set(id, [...(photosById.get(id) ?? []), photo]))
  const missions: TechnicianMission[] = owned.map((item) => {
    const tasks = (taskMap.get(item.projectId) ?? []).filter((task) => String(task.assignedTechnicianId) === user.id)
    const type = projectTypeMap.get(item.projectId)?.projectType.toUpperCase().includes('MAINTENANCE') || ['MAINTENANCE', 'REPAIR', 'DIAGNOSTIC'].includes(item.type.toUpperCase()) ? 'Maintenance' : 'Installation'
    return {
      id: String(item.id), projectId: `Project #${item.projectId}`, client: `Client #${item.clientId}`, initials: `C${item.clientId}`,
      type, system: item.description || item.title, date: dateOnly(item.scheduledStartAt), time: dateTime(item.scheduledStartAt),
      duration: `${Math.max(1, Math.round((new Date(item.scheduledEndAt).getTime() - new Date(item.scheduledStartAt).getTime()) / 60000))} minutes`,
      priority: 'Unspecified', status: statusLabel(item.status), city: 'Location not exposed by intervention API', address: 'Site address not exposed by intervention API',
      clientContact: 'Contact details not exposed by intervention API', technicianId: user.id, technician: user.name,
      instructions: item.description || item.title, tasks: tasks.map((task) => ({ id: String(task.id), label: task.title, instruction: task.description || 'No task instructions supplied.', completed: statusForTask(task), status: task.status })),
      equipment: [], observations: '', photos: photosById.get(item.id) ?? [], updatedAt: item.updatedAt, rawStatus: item.status,
    }
  })
  const missionById = new Map(missions.map((mission) => [mission.id, mission]))
  const materials: TechnicianMaterialRequest[] = requests.filter((request) => String(request.technicianId) === user.id).flatMap((request: MaterialRequestResponse) => request.lines.map((line, index) => {
    const mission = missionById.get(String(request.interventionId))
    return { id: `${request.id}-${index}`, missionId: String(request.interventionId), projectId: mission?.projectId ?? 'Project information unavailable', client: mission?.client ?? 'Client information unavailable', item: line.itemName, quantity: line.quantity, unit: line.unit, justification: request.requestNote, status: requestStatus(request.status), requestedAt: displayDate(request.createdAt), managerNote: request.decisionNote ?? undefined }
  }))
  const reports: TechnicianReport[] = missions.filter((mission) => ['PENDING_VALIDATION', 'CORRECTION_REQUESTED', 'VALIDATED', 'COMPLETED'].includes(mission.rawStatus)).map((mission) => {
    const source = owned.find((item) => String(item.id) === mission.id) as InterventionResponse
    const status = source.status === 'CORRECTION_REQUESTED' ? 'Rejected' : source.status === 'VALIDATED' || source.status === 'COMPLETED' ? 'Validated' : 'Pending validation'
    const reportText = source.completionReport ?? ''
    const workDescription = reportText.match(/Work performed: ([\s\S]*?)(?=\n\nProblems encountered:|$)/)?.[1] ?? reportText
    const problems = reportText.match(/Problems encountered: ([\s\S]*?)(?=\n\nRecommendations:|$)/)?.[1] ?? ''
    const recommendations = reportText.match(/Recommendations: ([\s\S]*)$/)?.[1] ?? ''
    return { id: `Intervention #${source.id}`, missionId: mission.id, projectId: mission.projectId, client: mission.client, missionType: mission.type, submittedAt: displayDate(source.completedAt ?? source.updatedAt), workDescription, problems, recommendations, photos: mission.photos, status, managerFeedback: source.correctionNote ?? undefined }
  })
  return { profile: user, missions, materials, reports, inventory }
}

export function TechnicianDataProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const user = session?.user
  const profile = useMemo(() => user ? profileFromUser(user) : null, [user])
  const [dataset, setDataset] = useState<Dataset | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
    if (!profile) { setError('Sign in again to load assigned interventions.'); setLoading(false); return }
    setLoading(true); setError('')
    try { setDataset(await loadDataset(profile)) } catch (cause) { setError(getApiErrorMessage(cause, 'Assigned work could not be loaded from the services.')) }
    finally { setLoading(false) }
  }, [profile])
  useEffect(() => {
    if (!profile) return
    let active = true
    void loadDataset(profile).then((data) => { if (active) { setDataset(data); setError(''); setLoading(false) } }).catch((cause: unknown) => { if (active) { setError(getApiErrorMessage(cause, 'Assigned work could not be loaded from the services.')); setLoading(false) } })
    return () => { active = false }
  }, [profile])
  const value = useMemo<TechnicianDataValue | null>(() => {
    if (!dataset) return null
    return {
      ...dataset, loading, error, reload,
      updateProfile: async (nextProfile) => {
        const updated = await updateProfile({ name: nextProfile.name, phoneNumber: nextProfile.phone || null })
        setDataset((current) => current ? { ...current, profile: profileFromUser(updated) } : current)
      },
      updateMissionStatus: async (id, status) => {
        const raw = status === 'In progress' ? 'IN_PROGRESS' : status === 'Completed' ? 'PENDING_VALIDATION' : status === 'Cancelled' ? 'CANCELLED' : 'SCHEDULED'
        await updateInterventionStatus(Number(id), raw, status === 'Completed' ? 'Field work completed. See submitted technical report.' : undefined)
        await reload()
      },
      toggleMissionTask: async (missionId, taskId) => {
        const mission = dataset.missions.find((item) => item.id === missionId)
        const task = mission?.tasks.find((item) => item.id === taskId)
        if (!mission || !task) return
        if (task.status === 'COMPLETED' || task.status === 'CANCELLED') return
        await updateTaskStatus(Number(mission.projectId.replace('Project #', '')), Number(taskId), task.status === 'PLANNED' ? 'IN_PROGRESS' : 'COMPLETED')
        await reload()
      },
      updateMissionObservations: () => undefined,
      addMissionPhotos: async (missionId, photos) => {
        const id = Number(missionId)
        await Promise.all(photos.flatMap((photo) => photo.file ? [uploadInterventionPhoto(id, photo.file)] : []))
        await reload()
      },
      removeMissionPhoto: () => undefined,
      removeReportPhoto: () => undefined,
      createPhotoAttachments: (files) => files.filter((file) => file.type.startsWith('image/')).map((file, index) => {
        const url = URL.createObjectURL(file)
        return { id: `local-${Date.now()}-${index}`, name: file.name, url, size: file.size, file }
      }),
      submitMaterialRequest: async (request: NewMaterialRequest) => {
        await createMaterialRequest({ interventionId: Number(request.missionId), lines: [{ itemId: request.itemId, quantity: request.quantity }], note: request.justification })
        await reload()
      },
      saveTechnicianReport: async (report, submit) => {
        if (!submit) return false
        const body = [`Work performed: ${report.workDescription}`, `Problems encountered: ${report.problems || 'None recorded.'}`, `Recommendations: ${report.recommendations}`].join('\n\n')
        await updateInterventionStatus(Number(report.missionId), 'PENDING_VALIDATION', body)
        await Promise.all(report.photos.flatMap((photo) => photo.file ? [uploadInterventionPhoto(Number(report.missionId), photo.file)] : []))
        await reload()
        return true
      },
    }
  }, [dataset, loading, error, reload])
  if (!profile) return <main className="dashboard-error-state" role="alert"><strong>Technician data unavailable</strong><p>Sign in again to load your assigned records.</p></main>
  if (!value && loading) return <main className="route-loading"><span />Loading live technician records…</main>
  if (!value && error) return <main className="dashboard-error-state" role="alert"><strong>Technician records are unavailable</strong><p>{error}</p><button className="button button--primary" type="button" onClick={() => void reload()}>Try again</button></main>
  return value ? <TechnicianDataContext.Provider value={value}>{children}</TechnicianDataContext.Provider> : null
}
