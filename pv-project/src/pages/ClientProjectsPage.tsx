import { useMemo, useState } from 'react'
import { ArrowUpRight, BriefcaseBusiness, Search } from 'lucide-react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import { ClientEmptyState, ClientPageHeader, ClientProjectProgressCard, ClientTimeline } from '../components/client/ClientUI'
import { useClientData } from '../contexts/ClientDataContext'
import type { ClientProject } from '../data/client'
import { clientMoney } from '../utils/clientFormat'
import '../styles/dashboard.css'
import '../styles/client.css'

export default function ClientProjectsPage() {
  const globalQuery = useOutletContext<string>()
  const { projects, reportsUnavailable } = useClientData()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All projects')
  const selectedId = params.get('project')
  const selected = projects.find((project) => project.id === selectedId) ?? null
  const term = `${globalQuery} ${search}`.trim().toLowerCase()
  const filtered = useMemo(() => projects.filter((project) => (!term || `${project.id} ${project.title} ${project.kind} ${project.system}`.toLowerCase().includes(term)) && (filter === 'All projects' || (filter === 'Active' ? !['Completed', 'Cancelled'].includes(project.status) : project.status === 'Completed'))), [projects, term, filter])
  const selectProject = (project: ClientProject | null) => { const next = new URLSearchParams(params); if (project) next.set('project', project.id); else next.delete('project'); setParams(next) }
  return <div className="client-page dashboard-page">
    <ClientPageHeader title="My projects" subtitle="Track project progress, saved tasks, milestones and next steps." icon={BriefcaseBusiness} />
    {reportsUnavailable && <div className="client-readonly-note"><span>i</span><p>Project, task and milestone data is live. Technician reports are not exposed to client accounts through the current backend API.</p></div>}
    <div className="client-filter-bar client-filter-bar--standalone"><label className="client-search"><Search size={16} /><input aria-label="Search projects" placeholder="Search projects or systems" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="client-filter"><span>Project status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{['All projects', 'Active', 'Completed'].map((value) => <option key={value}>{value}</option>)}</select></label><span className="client-result-count">{filtered.length} projects</span></div>
    <div className="client-project-layout">
      <div className="client-project-grid">{filtered.length ? filtered.map((project) => <button className={`client-project-select ${selected?.id === project.id ? 'is-selected' : ''}`} key={project.id} type="button" onClick={() => selectProject(project)}><ClientProjectProgressCard project={project} showDetailsLink={false} /><span className="client-project-select__hint">Open timeline <ArrowUpRight size={14} /></span></button>) : <ClientEmptyState title="No projects match" detail="Try a different project search or filter." />}</div>
      {selected ? <Panel title={selected.title} subtitle={`${selected.id} · ${selected.kind}${selected.installationType ? ` · ${selected.installationType}` : ''}`} className="client-panel client-project-detail">
        <button className="client-detail-close" type="button" onClick={() => selectProject(null)}>Close details</button>
        <div className="client-project-detail__facts"><div><small>System</small><strong>{selected.system}</strong></div><div><small>Location</small><strong>{selected.location}</strong></div><div><small>Target closeout</small><strong>{selected.due}</strong></div><div><small>Project value</small><strong>{clientMoney(selected.total, selected.currency)}</strong></div></div>
        <div className="client-project-detail__status"><StatusBadge status={selected.status} /><span>{selected.progress}% complete</span></div>
        <ClientTimeline milestones={selected.milestones} />
        {selected.kind === 'Installation' ? <div className="client-project-payment-rule"><strong>Installation payment milestones</strong><p>Work starts after backend verification of the 20% advance. The remaining 80% is due only after the Project Manager validates completion.</p></div> : <div className="client-project-payment-rule is-service"><strong>Maintenance service workflow</strong><p>This service follows its agreed scope and closeout. The installation 20% / 80% split does not apply.</p></div>}
        <h3 className="client-subheading">Project tasks</h3>
        <div className="client-assigned-work">{selected.tasks.length ? selected.tasks.map((task) => <div key={task.id}><span><strong>{task.title}</strong><small>{task.description || `Due ${task.due}${task.technicianId ? ` · Technician #${task.technicianId}` : ''}`}</small></span><StatusBadge status={task.status} /></div>) : <span>No project task records have been created.</span>}</div>
        <p className="client-form-note">Technician reports and photos are not exposed to client accounts by the current backend API.</p>
      </Panel> : <Panel title="Choose a project" subtitle="Select one of your projects to see its stage timeline" className="client-panel client-project-detail client-project-detail--empty"><ClientEmptyState title="Project details" detail="Your selected project timeline, milestones and assigned work will appear here." /></Panel>}
    </div>
  </div>
}
