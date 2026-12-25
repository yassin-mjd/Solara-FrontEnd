import { ArrowLeft, ArrowUpRight, CalendarClock, CheckCircle2, CircleAlert, ClipboardCheck, MapPin, PackageCheck, ShieldCheck, Wrench } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PhotoPicker, TechnicianEmptyState, TechnicianPageHeader, TechnicianPriorityBadge } from '../components/technician/TechnicianUI'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import { useTechnicianData } from '../contexts/TechnicianDataContext'
import '../styles/dashboard.css'
import '../styles/technician.css'

type MissionAction = 'start'

export default function TechnicianMissionDetailPage() {
  const { id = '' } = useParams()
  const { missions, reports, updateMissionStatus, toggleMissionTask, addMissionPhotos, createPhotoAttachments } = useTechnicianData()
  const mission = missions.find((item) => item.id === id)
  const [pendingAction, setPendingAction] = useState<MissionAction | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  if (!mission) return <div className="technician-page tech-section-page"><TechnicianPageHeader title="Mission unavailable" subtitle="This intervention is not in your assigned work list." icon={CircleAlert} /><TechnicianEmptyState title="Mission not assigned to you" detail="Open your assigned mission list to continue. The detail screen only shows missions assigned to your technician profile." action={<Link className="button button--primary" to="/technician/missions">Back to my missions</Link>} /></div>

  const completedTasks = mission.tasks.filter((task) => task.completed).length
  const progress = mission.tasks.length ? Math.round((completedTasks / mission.tasks.length) * 100) : 0
  const relatedReport = reports.find((report) => report.missionId === mission.id)
  const canAttachEvidence = mission.status === 'In progress' || mission.status === 'Completed'

  const confirmMissionAction = async () => {
    if (!pendingAction) return
    try { await updateMissionStatus(mission.id, 'In progress'); setNotice('Intervention started.'); setError(''); setPendingAction(null) }
    catch { setError('The intervention could not be started. Check its backend status and try again.') }
  }
  const addPhotos = async (files: File[]) => {
    try { await addMissionPhotos(mission.id, createPhotoAttachments(files)); setNotice('Photos uploaded to the intervention record.'); setError('') }
    catch { setError('The selected photos could not be uploaded.') }
  }

  return (
    <div className="technician-page tech-section-page tech-mission-detail-page">
      <TechnicianPageHeader title={mission.client} subtitle={`${mission.projectId} · ${mission.system}`} icon={mission.type === 'Installation' ? Wrench : PackageCheck} backLabel="My missions" backTo="/technician/missions" action={<StatusBadge status={mission.status} />} />
      <div className="tech-detail-label-row"><span className={`tech-service-type tech-service-type--${mission.type.toLowerCase()}`}>{mission.type}</span><TechnicianPriorityBadge priority={mission.priority} /><span className="tech-detail-id">{mission.id}</span></div>

      <div className="tech-mission-detail-grid">
        <div className="tech-mission-detail-main">
          <Panel title="Intervention progress" subtitle={`${completedTasks} of ${mission.tasks.length} assigned tasks complete`} className="tech-panel tech-detail-progress-panel">
            <div className="tech-detail-progress-heading"><strong>{progress}%</strong><span>{mission.status === 'Completed' || mission.status === 'Report submitted' ? 'Field work declared complete' : 'Field task progress'}</span></div>
            <div className="tech-progress-track" role="progressbar" aria-label="Mission task completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div>
            <div className="tech-detail-facts"><span><CalendarClock size={15} /><strong>{mission.time}</strong> · {new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(`${mission.date}T00:00:00`))}</span><span><MapPin size={15} />{mission.city}</span><span><ShieldCheck size={15} />Assigned to {mission.technician}</span></div>
          </Panel>

          <Panel title="Assigned tasks" subtitle="Update each task as the site work progresses" className="tech-panel tech-detail-tasks-panel">
            <div className="tech-detail-task-list">{mission.tasks.map((task) => <button className={`tech-detail-task ${task.completed ? 'is-complete' : ''}`} type="button" key={task.id} disabled={mission.status !== 'In progress' || task.completed || task.status === 'CANCELLED'} aria-pressed={task.completed} onClick={() => { void toggleMissionTask(mission.id, task.id).catch(() => setError('Task progress could not be saved to Project-Service.')) }}><span className="tech-task-check">{task.completed && <CheckCircle2 size={18} />}</span><span><strong>{task.label}</strong><small>{task.instruction} · {task.status === 'PLANNED' ? 'Tap to start task' : task.status === 'IN_PROGRESS' ? 'Tap when complete' : task.status.toLowerCase()}</small></span></button>)}</div>
            {mission.status !== 'In progress' && mission.status !== 'Completed' && mission.status !== 'Report submitted' && <p className="tech-inline-hint"><CircleAlert size={14} /> The Project Manager must schedule the intervention before you can start it.</p>}
            {mission.status === 'In progress' && !mission.tasks.every((task) => task.completed) && <p className="tech-inline-hint"><CircleAlert size={14} /> Complete the assigned checklist before submitting your completion report.</p>}
          </Panel>

          <Panel title="Technical instructions" subtitle={mission.type === 'Installation' ? 'Installation and commissioning notes' : 'Maintenance scope and service notes'} className="tech-panel tech-instructions-panel">
            <p className="tech-instructions-copy">{mission.instructions}</p>
            {mission.type === 'Maintenance' ? <div className="tech-workflow-reminder tech-workflow-reminder--service"><span>Service workflow</span><strong>Inspection → service report → manager validation</strong><small>Maintenance follows its approved scope; installation payment milestones do not apply.</small></div> : <div className="tech-workflow-reminder"><span>Installation safety</span><strong>Follow the site plan and report commissioning evidence</strong><small>Payment and project activation gates are managed by your Project Manager.</small></div>}
          </Panel>
        </div>

        <aside className="tech-mission-detail-side">
          <Panel title="Client and site" subtitle="Use the assigned details for this visit" className="tech-panel tech-client-panel">
            <div className="tech-client-identity"><span>{mission.initials}</span><div><strong>{mission.client}</strong><small>{mission.type} · {mission.projectId}</small></div></div>
            <div className="tech-contact-list"><div><span>Location</span><strong><MapPin size={14} />{mission.address}</strong></div><div><span>Site contact</span><strong>{mission.clientContact}</strong></div><div><span>Scheduled</span><strong><CalendarClock size={14} />{mission.time} · {mission.duration}</strong></div></div>
            <Link className="tech-direction-link" to="/technician/missions"><ArrowLeft size={14} /> Back to all missions</Link>
          </Panel>
          <Panel title="Required equipment" subtitle={`${mission.equipment.length} items in the field checklist`} className="tech-panel tech-equipment-panel">
            <ul className="tech-equipment-list">{mission.equipment.map((item) => <li key={item}><span><PackageCheck size={14} /></span>{item}</li>)}</ul>
            <Link className="tech-equipment-request" to={`/technician/materials?mission=${mission.id}`}>Request extra materials <ArrowUpRight size={14} /></Link>
          </Panel>
        </aside>
      </div>

      <Panel title="Completion observations" subtitle="The intervention API stores these notes with the submitted completion report" className="tech-panel tech-observation-panel">
        <p className="tech-instructions-copy">There is no endpoint for saving a separate observation draft. Add site conditions, readings, problems and recommendations in the technical report before submission.</p>
        {notice && <p className="tech-inline-success" role="status">{notice}</p>}{error && <p className="tech-form-error" role="alert">{error}</p>}
      </Panel>

      <Panel title="Site photos" subtitle="Capture array, inverter, equipment or maintenance evidence" className="tech-panel tech-mission-photos-panel">
        <PhotoPicker photos={mission.photos} onFiles={(files) => { void addPhotos(files) }} label="Mission photos" />
        {!canAttachEvidence && <p className="tech-inline-hint"><CircleAlert size={14} /> Start the intervention before attaching site evidence.</p>}
      </Panel>

      {relatedReport?.status === 'Rejected' && relatedReport.managerFeedback && <section className="tech-correction-callout"><CircleAlert size={17} /><div><strong>Manager requested report corrections</strong><p>{relatedReport.managerFeedback}</p><Link to={`/technician/reports?report=${relatedReport.id}`}>Review correction and resubmit <ArrowUpRight size={14} /></Link></div></section>}
      {mission.status === 'Completed' && <div className="tech-completion-gate"><CheckCircle2 size={17} /><div><strong>Intervention completion recorded</strong><span>The Project Manager must validate your report before project closeout. You cannot close the project from this screen.</span></div></div>}
      {mission.status === 'Report submitted' && <div className="tech-completion-gate"><ClipboardCheck size={17} /><div><strong>Technical report submitted</strong><span>Project Manager validation is the next step. This does not close the project.</span>{relatedReport && <StatusBadge status={relatedReport.status} />}</div></div>}

      <div className="tech-sticky-actions">
        {mission.rawStatus === 'SCHEDULED' && <button className="button button--primary tech-touch-button" type="button" onClick={() => setPendingAction('start')}>Start intervention <Wrench size={16} /></button>}
        {mission.rawStatus === 'PLANNED' && <span className="tech-inline-hint"><CircleAlert size={14} /> Waiting for the Project Manager to schedule this intervention.</span>}
        {mission.status === 'In progress' && <Link className="button button--primary tech-touch-button" to={`/technician/reports?mission=${mission.id}`}>Complete report and request validation <ClipboardCheck size={16} /></Link>}
        {(mission.status === 'Completed' || mission.status === 'Report submitted') && <Link className="button button--primary tech-touch-button" to={relatedReport ? `/technician/reports?report=${encodeURIComponent(relatedReport.id)}` : `/technician/reports?mission=${mission.id}`}>{relatedReport?.status === 'Rejected' ? 'Update technical report' : 'View technical report'} <ArrowUpRight size={16} /></Link>}
      </div>
      {pendingAction && <ConfirmDialog title="Start this intervention?" description="This will update the assigned intervention status in the backend." confirmLabel="Start work" onCancel={() => setPendingAction(null)} onConfirm={() => { void confirmMissionAction() }} />}
    </div>
  )
}
