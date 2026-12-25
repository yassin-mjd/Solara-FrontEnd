import { ArrowUpRight, Clock3, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { TechnicianMission } from '../../data/technician'
import StatusBadge from '../ui/StatusBadge'
import { TechnicianPriorityBadge } from './TechnicianUI'
import { formatMissionDate } from '../../utils/technicianDate'

export default function TechnicianMissionCard({ mission }: { mission: TechnicianMission }) {
  return (
    <Link to={`/technician/missions/${mission.id}`} className="tech-mission-card">
      <span className={`tech-mission-card__kind tech-mission-card__kind--${mission.type.toLowerCase()}`}>{mission.type === 'Installation' ? 'PV' : 'Service'}</span>
      <span className="tech-mission-card__main"><span className="tech-mission-card__top"><strong>{mission.client}</strong><StatusBadge status={mission.status} /></span><span className="tech-mission-card__project">{mission.projectId} · {mission.system}</span><span className="tech-mission-card__meta"><span><MapPin size={13} />{mission.city}</span><span><Clock3 size={13} />{formatMissionDate(mission.date)} · {mission.time}</span></span></span>
      <span className="tech-mission-card__trailing"><TechnicianPriorityBadge priority={mission.priority} /><ArrowUpRight size={16} /></span>
    </Link>
  )
}
