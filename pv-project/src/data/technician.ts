export type TechnicianMissionStatus = 'Assigned' | 'Acknowledged' | 'In progress' | 'Completed' | 'Report submitted' | 'Cancelled'
export type TechnicianMissionType = 'Installation' | 'Maintenance'
export type TechnicianPriority = 'Urgent' | 'High' | 'Normal' | 'Unspecified'

export type MissionTask = { id: string; label: string; instruction: string; completed: boolean; status: string }
export type PhotoAttachment = { id: string; name: string; url: string; size: number; file?: File }
export type TechnicianProfile = { id: string; name: string; initials: string; email: string; phone: string }
export type TechnicianMission = {
  id: string; projectId: string; client: string; initials: string; type: TechnicianMissionType; system: string
  date: string; time: string; duration: string; priority: TechnicianPriority; status: TechnicianMissionStatus
  city: string; address: string; clientContact: string; technicianId: string; technician: string
  instructions: string; tasks: MissionTask[]; equipment: string[]; observations: string; photos: PhotoAttachment[]
  updatedAt: string; rawStatus: string
}
export type MaterialRequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Delivered'
export type TechnicianMaterialRequest = {
  id: string; missionId: string; projectId: string; client: string; item: string; quantity: number; unit: string
  justification: string; status: MaterialRequestStatus; requestedAt: string; managerNote?: string
}
export type TechnicianReportStatus = 'Pending validation' | 'Validated' | 'Rejected'
export type TechnicianReport = {
  id: string; missionId: string; projectId: string; client: string; missionType: TechnicianMissionType
  submittedAt: string; workDescription: string; problems: string; recommendations: string; photos: PhotoAttachment[]
  status: TechnicianReportStatus; managerFeedback?: string
}
export type TechnicianActivity = { id: string; title: string; detail: string; time: string; tone: 'green' | 'gold' | 'blue' | 'rose' }
export type TechnicianUrgentTask = { id: string; title: string; detail: string; missionId: string; priority: TechnicianPriority; due: string }
