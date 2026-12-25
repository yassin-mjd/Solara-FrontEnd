import { createContext, useContext } from 'react'
import type { InventoryItemResponse } from '../api/adminData'
import type { PhotoAttachment, TechnicianMaterialRequest, TechnicianMission, TechnicianMissionStatus, TechnicianProfile, TechnicianReport } from '../data/technician'

export type NewMaterialRequest = { missionId: string; itemId: number; item: string; quantity: number; unit: string; justification: string }
export type TechnicianDataValue = {
  profile: TechnicianProfile
  missions: TechnicianMission[]
  materials: TechnicianMaterialRequest[]
  reports: TechnicianReport[]
  inventory: InventoryItemResponse[]
  loading: boolean
  error: string
  reload: () => Promise<void>
  updateProfile: (profile: Pick<TechnicianProfile, 'name' | 'phone'>) => Promise<void>
  updateMissionStatus: (missionId: string, status: TechnicianMissionStatus) => Promise<void>
  toggleMissionTask: (missionId: string, taskId: string) => Promise<void>
  updateMissionObservations: (missionId: string, observations: string) => void
  addMissionPhotos: (missionId: string, photos: PhotoAttachment[]) => Promise<void>
  removeMissionPhoto: (missionId: string, photoId: string) => void
  removeReportPhoto: (reportId: string, photoId: string) => void
  createPhotoAttachments: (files: File[]) => PhotoAttachment[]
  submitMaterialRequest: (request: NewMaterialRequest) => Promise<void>
  saveTechnicianReport: (report: TechnicianReport, submit: boolean) => Promise<boolean>
}

export const TechnicianDataContext = createContext<TechnicianDataValue | null>(null)
export function useTechnicianData() {
  const context = useContext(TechnicianDataContext)
  if (!context) throw new Error('Technician pages must be rendered inside TechnicianDataProvider.')
  return context
}
