import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, ClipboardList, MapPin, PackagePlus, ShieldAlert, Stethoscope, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { TechnicianMission } from '../../data/technician'
import Panel from '../ui/Panel'
import StatusBadge from '../ui/StatusBadge'
import { TechnicianPriorityBadge } from './TechnicianUI'

export function TechnicianSchedulePanel({ missions, today }: { missions: TechnicianMission[]; today: string }) {
  const todayMissions = missions.filter((mission) => mission.date === today).sort((a, b) => a.time.localeCompare(b.time))
  return <Panel title="Today's mission schedule" subtitle="Interventions returned by the backend for your account" className="tech-panel tech-schedule-panel" action={<Link className="tech-panel-action" to="/technician/missions">See all <ArrowUpRight size={14} /></Link>}>
    {todayMissions.length ? <div className="tech-schedule-list">{todayMissions.map((mission) => <Link to={`/technician/missions/${mission.id}`} className="tech-schedule-item" key={mission.id}><time>{mission.time}</time><span className={`tech-schedule-type tech-schedule-type--${mission.type.toLowerCase()}`}>{mission.type === 'Installation' ? <Wrench size={15} /> : <Stethoscope size={15} />}</span><span className="tech-schedule-copy"><strong>{mission.client}</strong><span>{mission.projectId} · {mission.city}</span><small>{mission.system}</small></span><StatusBadge status={mission.status} /><ArrowRight className="tech-schedule-arrow" size={15} /></Link>)}</div> : <div className="tech-empty-inline"><CalendarDays size={18} /><span>No interventions are scheduled for today.</span><Link to="/technician/missions">Review assigned work</Link></div>}
  </Panel>
}

export function TechnicianUrgentPanel({ missions }: { missions: TechnicianMission[] }) {
  const today = new Date().toISOString().slice(0, 10)
  const attention = missions.filter((mission) => mission.rawStatus === 'CORRECTION_REQUESTED' || (mission.date < today && !['COMPLETED', 'VALIDATED', 'CANCELLED'].includes(mission.rawStatus))).slice(0, 4)
  return <Panel title="Items requiring attention" subtitle="Derived from intervention status and scheduled dates" className="tech-panel tech-urgent-panel" action={<ShieldAlert size={16} className="tech-panel-icon-warn" />}>
    {attention.length ? <div className="tech-urgent-list">{attention.map((mission) => <Link to={mission.rawStatus === 'CORRECTION_REQUESTED' ? `/technician/reports?mission=${mission.id}` : `/technician/missions/${mission.id}`} className="tech-urgent-item" key={mission.id}><span className="tech-urgent-mark tech-urgent-mark--urgent"><i /></span><span className="tech-urgent-copy"><strong>{mission.rawStatus === 'CORRECTION_REQUESTED' ? 'Report corrections requested' : 'Scheduled date has passed'}</strong><small>{mission.client} · {mission.projectId}</small><span>{mission.date}</span></span><TechnicianPriorityBadge priority="Unspecified" /><ArrowUpRight size={14} /></Link>)}</div> : <div className="tech-empty-inline"><CheckCircle2 size={18} /><span>No overdue or correction-requested interventions.</span></div>}
  </Panel>
}

export function TechnicianUpcomingPanel({ missions, today }: { missions: TechnicianMission[]; today: string }) {
  const upcoming = missions.filter((mission) => mission.date > today && !['Completed', 'Report submitted', 'Cancelled'].includes(mission.status)).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)).slice(0, 3)
  return <Panel title="Upcoming interventions" subtitle="The next scheduled visits in your assigned records" className="tech-panel tech-upcoming-panel" action={<Link className="tech-panel-action" to="/technician/missions">Open missions <ArrowUpRight size={14} /></Link>}>
    {upcoming.length ? <div className="tech-upcoming-list">{upcoming.map((mission) => <Link to={`/technician/missions/${mission.id}`} className="tech-upcoming-item" key={mission.id}><span className="tech-date-tile"><strong>{new Date(`${mission.date}T00:00:00`).getDate()}</strong><small>{new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(`${mission.date}T00:00:00`))}</small></span><span className="tech-upcoming-copy"><strong>{mission.client}</strong><span><MapPin size={12} />{mission.city} · {mission.time}</span><small>{mission.type} · {mission.system}</small></span><ArrowUpRight size={15} /></Link>)}</div> : <div className="tech-empty-inline"><CalendarDays size={18} /><span>No upcoming visits are assigned.</span></div>}
  </Panel>
}

export function TechnicianRecentActivityPanel({ missions }: { missions: TechnicianMission[] }) {
  const recent = [...missions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4)
  return <Panel title="Recently updated interventions" subtitle="Latest intervention records returned by the backend" className="tech-panel tech-recent-activity-panel">
    {recent.length ? <div className="tech-activity-list">{recent.map((mission) => <article className="tech-activity-item" key={mission.id}><span className="tech-activity-icon tech-activity-icon--green"><i /></span><span><strong>{mission.client} · {mission.status}</strong><small>{mission.projectId} · {mission.type}</small></span><time>{new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(mission.updatedAt))}</time></article>)}</div> : <div className="tech-empty-inline"><ClipboardList size={18} /><span>No assigned intervention records are available.</span></div>}
  </Panel>
}

export function TechnicianQuickActionsPanel() {
  return <Panel title="Quick actions" subtitle="Keep field records up to date" className="tech-panel tech-quick-actions-panel"><div className="tech-quick-action-grid"><Link to="/technician/missions"><span><ClipboardList size={17} /></span><strong>Open missions</strong><small>Review tasks and intervention details</small><ArrowUpRight size={14} /></Link><Link to="/technician/materials"><span><PackagePlus size={17} /></span><strong>Request materials</strong><small>Ask your manager for equipment</small><ArrowUpRight size={14} /></Link><Link to="/technician/reports"><span><CheckCircle2 size={17} /></span><strong>Write a report</strong><small>Submit completed intervention work</small><ArrowUpRight size={14} /></Link></div></Panel>
}
