import { createContext, useContext } from 'react'
import type { CustomerRequestResponse, InterventionResponse, ProjectProgressResponse, ProjectResponse } from '../api/adminData'
import type { InterventionPhotoResponse, ProjectMilestoneResponse, ProjectTaskResponse, QuoteResponse } from '../api/business'
import type { UserResponse } from '../api/types'

export type ManagerProjectRecord = ProjectResponse & { progress: ProjectProgressResponse; tasks: ProjectTaskResponse[]; milestones: ProjectMilestoneResponse[] }
export type ManagerInterventionRecord = InterventionResponse & { photos: InterventionPhotoResponse[] }
export type ManagerDataValue = {
  user: UserResponse
  requests: CustomerRequestResponse[]
  projects: ManagerProjectRecord[]
  interventions: ManagerInterventionRecord[]
  quotations: QuoteResponse[]
  quotationsUnavailable: boolean
  loading: boolean
  error: string
  reload: () => Promise<void>
}
export const ManagerDataContext = createContext<ManagerDataValue | null>(null)
export function useManagerData() {
  const value = useContext(ManagerDataContext)
  if (!value) throw new Error('Project manager pages must be rendered inside ManagerDataProvider.')
  return value
}
