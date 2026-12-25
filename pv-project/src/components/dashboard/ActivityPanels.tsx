import { ArrowUpRight, CalendarDays, ChevronRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { displayDate, displayEnum } from '../../api/adminData'
import type { ProjectRecord } from '../../data/adminDashboard'
import Panel from '../ui/Panel'
import StatusBadge from '../ui/StatusBadge'

export type UpcomingActivity = {
  id: number
  title: string
  location: string
  scheduledAt: string
  type: string
}

export function RecentProjectsPanel({ projects }: { projects: ProjectRecord[] }) {
  return (
    <Panel title="Recent projects" subtitle="Projects most recently updated in the database" className="projects-panel">
      {projects.length ? <div className="project-list">
        {projects.map((project) => (
          <article className="project-item" key={project.id}>
            <div className="project-item__top"><div><span className="project-code">Project #{project.id}</span><strong>{project.name}</strong><small>{project.client}</small></div><Link className="row-action" to="/admin/projects" aria-label={`Open ${project.name}`}><ArrowUpRight size={15} /></Link></div>
            <div className="project-progress"><div className="project-progress__track"><span style={{ width: `${project.progress ?? 0}%` }} /></div><strong>{project.progress === null ? '—' : `${project.progress}%`}</strong></div>
            <div className="project-item__status"><StatusBadge status={displayEnum(project.status)} /><span>Updated {displayDate(project.updatedAt)}</span></div>
          </article>
        ))}
      </div> : <div className="empty-state"><strong>No projects yet</strong><p>Projects will appear here after they are created in the platform.</p></div>}
      <Link className="panel-footer-link" to="/admin/projects">View all projects <ChevronRight size={15} /></Link>
    </Panel>
  )
}

export function ManagerActivityPanel({ managerCount }: { managerCount: number }) {
  return (
    <Panel title="Team activity" subtitle="The backend does not currently expose an activity history" className="activity-panel" action={<Link className="text-button" to="/admin/users">View team <ArrowUpRight size={14} /></Link>}>
      <div className="empty-state"><strong>{managerCount.toLocaleString()} project manager{managerCount === 1 ? '' : 's'} in the directory</strong><p>Recent actions cannot be shown until the API provides an activity feed.</p></div>
    </Panel>
  )
}

export function UpcomingActivitiesPanel({ activities }: { activities: UpcomingActivity[] }) {
  return (
    <Panel title="Upcoming interventions" subtitle="Scheduled work recorded by the platform" className="upcoming-panel" action={<span className="today-chip"><CalendarDays size={14} /> Schedule</span>}>
      {activities.length ? <div className="upcoming-list">
        {activities.map((activity) => (
          <div className="upcoming-item" key={activity.id}>
            <time>{displayDate(activity.scheduledAt)}</time>
            <span className="upcoming-item__line"><i /></span>
            <div className="upcoming-item__main"><strong>{activity.title}</strong><span><MapPin size={13} />{activity.location}</span></div>
            <span className="upcoming-type">{displayEnum(activity.type)}</span>
          </div>
        ))}
      </div> : <div className="empty-state"><strong>No scheduled interventions</strong><p>Scheduled intervention dates will appear here.</p></div>}
      <Link className="panel-footer-link" to="/admin/reports">View interventions <ChevronRight size={15} /></Link>
    </Panel>
  )
}
