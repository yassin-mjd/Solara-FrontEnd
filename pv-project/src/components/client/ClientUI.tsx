import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight, Check, Circle, Clock3 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ClientProject, ClientProjectMilestone } from '../../data/client'

export function ClientPageHeader({ title, subtitle, icon: Icon, action }: { title: string; subtitle: string; icon: LucideIcon; action?: ReactNode }) {
  return <div className="client-page-heading"><span className="client-page-heading__icon"><Icon size={19} /></span><div className="client-page-heading__copy"><span className="client-eyebrow">YOUR SOLARA PORTAL</span><h1>{title}</h1><p>{subtitle}</p></div>{action && <div className="client-page-heading__action">{action}</div>}</div>
}

export function ClientEmptyState({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="client-empty"><span><Circle size={19} /></span><strong>{title}</strong><p>{detail}</p>{action}</div>
}

export function ClientProgress({ value, label }: { value: number; label?: string }) {
  return <div className="client-progress"><div className="client-progress__meta"><strong>{value}%</strong>{label && <span>{label}</span>}</div><div className="client-progress__track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${value}%` }} /></div></div>
}

export function ClientTimeline({ milestones }: { milestones: ClientProjectMilestone[] }) {
  return milestones.length ? <ol className="client-timeline">{milestones.map((milestone, index) => <li className={`client-timeline__item client-timeline__item--${milestone.state.toLowerCase().replaceAll(' ', '-')}`} key={`${milestone.label}-${index}`}><span className="client-timeline__mark">{milestone.state === 'Complete' ? <Check size={12} /> : milestone.state === 'In progress' ? <Clock3 size={12} /> : <Circle size={8} />}</span><span className="client-timeline__copy"><strong>{milestone.label}</strong><small>{milestone.date}</small></span><span className="client-timeline__state">{milestone.state}</span></li>)}</ol> : <div className="client-assigned-work"><span>No milestones have been recorded for this project.</span></div>
}

export function ClientProjectProgressCard({ project, compact = false, showDetailsLink = true }: { project: ClientProject; compact?: boolean; showDetailsLink?: boolean }) {
  return <article className={`client-project-card ${compact ? 'client-project-card--compact' : ''}`}><div className="client-project-card__top"><span className={`client-project-token ${project.kind === 'Maintenance' ? 'client-project-token--service' : ''}`}>{project.kind === 'Installation' ? 'PV' : 'SV'}</span><div><span className="client-card-eyebrow">{project.id} · {project.kind}</span><h3>{project.title}</h3></div></div><p className="client-project-card__system">{project.system} <span>·</span> {project.location}</p><ClientProgress value={project.progress} label={project.status === 'Completed' ? 'Project complete' : `Target ${project.due}`} /><div className="client-project-card__footer"><span>{project.kind === 'Installation' && project.paymentState === 'Advance verified' ? '20% advance verified' : project.kind === 'Maintenance' ? 'Service workflow' : project.status}</span>{showDetailsLink && <Link to={`/client/projects?project=${project.id}`}>Project details <ArrowUpRight size={14} /></Link>}</div></article>
}
