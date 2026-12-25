import { useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, ClipboardCheck, FilePlus2, Search } from 'lucide-react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { PhotoPicker, TechnicianEmptyState, TechnicianPageHeader } from '../components/technician/TechnicianUI'
import { formatMissionDate } from '../utils/technicianDate'
import type { TechnicianReport } from '../data/technician'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import { useTechnicianData } from '../contexts/TechnicianDataContext'
import '../styles/dashboard.css'
import '../styles/technician.css'

type ReportValues = Pick<TechnicianReport, 'workDescription' | 'problems' | 'recommendations'>

export default function TechnicianReportsPage() {
  const { missions, reports, createPhotoAttachments, saveTechnicianReport } = useTechnicianData()
  const globalQuery = useOutletContext<string>()
  const [searchParams] = useSearchParams()
  const requestedReport = reports.find((report) => report.id === searchParams.get('report'))
  const requestedMission = missions.find((mission) => mission.id === searchParams.get('mission'))
  const newReportMissions = missions.filter((mission) => mission.status === 'In progress' && !reports.some((report) => report.missionId === mission.id))
  const requestedEdit = requestedReport?.status === 'Rejected' ? requestedReport : undefined
  const requestedMissionReport = requestedMission ? reports.find((report) => report.missionId === requestedMission.id) : undefined
  const requestedMissionCanReport = Boolean(requestedMission && newReportMissions.some((mission) => mission.id === requestedMission.id))
  const [search, setSearch] = useState(requestedEdit?.id ?? requestedReport?.id ?? requestedMissionReport?.id ?? '')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [formOpen, setFormOpen] = useState(Boolean(requestedEdit || requestedMissionCanReport))
  const [missionId, setMissionId] = useState(requestedEdit?.missionId ?? (requestedMissionCanReport ? requestedMission?.id : '') ?? '')
  const [editingId, setEditingId] = useState(requestedEdit?.id ?? '')
  const [values, setValues] = useState<ReportValues>({ workDescription: requestedEdit?.workDescription ?? '', problems: requestedEdit?.problems ?? '', recommendations: requestedEdit?.recommendations ?? '' })
  const [photos, setPhotos] = useState(requestedEdit?.photos ?? [])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pendingSubmit, setPendingSubmit] = useState(false)

  const editingReport = reports.find((report) => report.id === editingId)
  const editingMission = editingReport ? missions.find((mission) => mission.id === editingReport.missionId) : undefined
  const formMissionOptions = editingMission ? [editingMission, ...newReportMissions.filter((mission) => mission.id !== editingMission.id)] : newReportMissions
  const selectedMission = formMissionOptions.find((mission) => mission.id === missionId)
  const filteredReports = useMemo(() => reports.filter((report) => {
    const statusMatches = statusFilter === 'All statuses' || report.status === statusFilter
    const searchable = `${report.id} ${report.client} ${report.projectId} ${report.workDescription}`.toLowerCase()
    return statusMatches && searchable.includes(search.toLowerCase().trim()) && (!globalQuery.trim() || searchable.includes(globalQuery.toLowerCase().trim()))
  }), [globalQuery, reports, search, statusFilter])

  const openNewReport = (nextMissionId = '') => {
    setEditingId('')
    setMissionId(newReportMissions.some((mission) => mission.id === nextMissionId) ? nextMissionId : '')
    setValues({ workDescription: '', problems: '', recommendations: '' })
    setPhotos([])
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  const editReport = (report: TechnicianReport) => {
    setEditingId(report.id)
    setMissionId(report.missionId)
    setValues({ workDescription: report.workDescription, problems: report.problems, recommendations: report.recommendations })
    setPhotos(report.photos)
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  const validate = () => {
    if (!selectedMission) return 'Choose one of your assigned in-progress interventions, or a report requiring correction.'
    if (values.workDescription.trim().length < 20) return 'Describe the work in at least 20 characters.'
    if (values.recommendations.trim().length < 10) return 'Add a recommendation of at least 10 characters, or enter “No further action”.'
    if (values.workDescription.length + values.problems.length + values.recommendations.length + 65 > 4000) return 'Keep the complete report under 4,000 characters.'
    return ''
  }

  const persist = async (submit: boolean) => {
    const validation = validate()
    if (validation) { setError(validation); setPendingSubmit(false); return }
    if (!selectedMission) return
    const report: TechnicianReport = {
      id: editingReport?.id ?? `Intervention #${selectedMission.id}`,
      missionId: selectedMission.id,
      projectId: selectedMission.projectId,
      client: selectedMission.client,
      missionType: selectedMission.type,
      submittedAt: editingReport?.submittedAt ?? '',
      workDescription: values.workDescription.trim(),
      problems: values.problems.trim() || 'No issues recorded.',
      recommendations: values.recommendations.trim(),
      photos,
      status: 'Pending validation',
      managerFeedback: editingReport?.managerFeedback,
    }
    try {
      const saved = await saveTechnicianReport(report, submit)
      if (!saved) { setError('This intervention is not ready for report submission.'); setPendingSubmit(false); return }
      setNotice('Report submitted to your Project Manager for validation.')
      setError('')
      setPendingSubmit(false)
      setFormOpen(false)
    } catch { setError('The technical report could not be submitted. Check the intervention status and try again.'); setPendingSubmit(false) }
  }

  const onSave = (event: FormEvent<HTMLFormElement>, submit: boolean) => {
    event.preventDefault()
    if (submit) {
      const validation = validate()
      if (validation) { setError(validation); return }
      setPendingSubmit(true)
    } else void persist(false)
  }

  return (
    <div className="technician-page tech-section-page">
      <TechnicianPageHeader title="Technical reports" subtitle="Submit intervention completion reports and track manager validation or corrections." icon={ClipboardCheck} action={<button className="button button--primary" type="button" onClick={() => openNewReport()} disabled={!newReportMissions.length}><FilePlus2 size={15} /> New report</button>} />
      {notice && <p className="tech-page-notice" role="status">{notice}</p>}

      {formOpen && <Panel title={editingReport ? 'Update report after correction' : 'Create intervention report'} subtitle={editingReport ? 'Address the manager’s correction instructions before resubmitting.' : 'Submitting this report marks your in-progress intervention pending manager validation.'} className="tech-panel tech-report-composer">
        {editingReport?.managerFeedback && <div className="tech-report-feedback"><strong>Correction requested</strong><p>{editingReport.managerFeedback}</p></div>}
        <form onSubmit={(event) => onSave(event, true)} noValidate>
          <label className="tech-form-field"><span>Completed intervention</span><select value={missionId} onChange={(event) => { setMissionId(event.target.value); setEditingId('') }}><option value="">Choose an intervention</option>{formMissionOptions.map((mission) => <option key={mission.id} value={mission.id}>{mission.id} · {mission.client} · {mission.type}</option>)}</select></label>
          {selectedMission && <div className="tech-selected-mission"><strong>{selectedMission.projectId}</strong><span>{selectedMission.type} · {selectedMission.system} · {formatMissionDate(selectedMission.date)}</span><Link to={`/technician/missions/${selectedMission.id}`}>View mission <ArrowUpRight size={13} /></Link></div>}
          <label className="tech-form-field"><span>Work performed <b>*</b></span><textarea rows={5} maxLength={2000} value={values.workDescription} onChange={(event) => setValues({ ...values, workDescription: event.target.value })} placeholder="Describe checks completed, readings taken, equipment installed or repairs performed." /><small>{values.workDescription.length}/2000 · at least 20 characters</small></label>
          <label className="tech-form-field"><span>Problems encountered</span><textarea rows={3} maxLength={1200} value={values.problems} onChange={(event) => setValues({ ...values, problems: event.target.value })} placeholder="Record faults, delays, access issues or safety observations. Enter “None” if there were no issues." /></label>
          <label className="tech-form-field"><span>Recommendations <b>*</b></span><textarea rows={3} maxLength={1200} value={values.recommendations} onChange={(event) => setValues({ ...values, recommendations: event.target.value })} placeholder="Note follow-up maintenance or client recommendations." /></label>
          <PhotoPicker photos={photos} onFiles={(files) => setPhotos([...photos, ...createPhotoAttachments(files)])} onRemove={(photoId) => setPhotos(photos.filter((photo) => photo.id !== photoId))} label="Report photos" />
          {error && <p className="tech-form-error" role="alert">{error}</p>}
          <div className="tech-report-form-actions"><button className="button button--quiet" type="button" onClick={() => { setFormOpen(false); setError('') }}>Cancel</button><button className="button button--primary" type="submit"><ClipboardCheck size={15} /> Submit for validation</button></div>
          <p className="tech-form-note">Submitting sends this report to your Project Manager. The Project Manager validates or requests corrections; technicians cannot close projects.</p>
        </form>
      </Panel>}

      <Panel title="Report history" subtitle={`${filteredReports.length} intervention reports returned by the backend`} className="tech-panel tech-report-history-panel">
        <div className="tech-filter-bar"><label className="tech-search-field"><Search size={15} /><input aria-label="Search technical reports" placeholder="Search reports, client or project" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="tech-filter-select"><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>{['All statuses', 'Pending validation', 'Validated', 'Rejected'].map((status) => <option key={status}>{status}</option>)}</select></label></div>
        {filteredReports.length ? <div className="tech-report-list">{filteredReports.map((report) => { const mission = missions.find((item) => item.id === report.missionId); return <article className="tech-report-card" key={report.id}><div className="tech-report-card__head"><span className="tech-report-icon"><ClipboardCheck size={17} /></span><div><strong>{report.client}</strong><small>{report.projectId} · {report.missionType} · {report.id}</small></div><StatusBadge status={report.status} /></div><p className="tech-report-description">{report.workDescription}</p><div className="tech-report-card__meta"><span>{report.submittedAt}</span>{mission && <Link to={`/technician/missions/${mission.id}`}>Open mission <ArrowUpRight size={13} /></Link>}</div>{report.managerFeedback && <div className={`tech-report-feedback ${report.status === 'Rejected' ? 'is-correction' : 'is-validated'}`}><strong>{report.status === 'Rejected' ? 'Manager correction request' : 'Manager validation note'}</strong><p>{report.managerFeedback}</p></div>}{report.status === 'Rejected' && <button className="button button--primary tech-report-edit-button" type="button" onClick={() => editReport(report)}>Update and resubmit <ArrowUpRight size={14} /></button>}</article> })}</div> : <TechnicianEmptyState title="No reports match" detail="Change your search or status filter, or create a report for an in-progress intervention." action={newReportMissions.length ? <button className="button button--primary" type="button" onClick={() => openNewReport()}>Create a report</button> : undefined} />}
      </Panel>
      {pendingSubmit && <ConfirmDialog title="Submit technical report?" description="This completion report will be sent to your Project Manager, and the intervention will move to pending validation. Project closure remains a manager action." confirmLabel="Submit report" onCancel={() => setPendingSubmit(false)} onConfirm={() => { void persist(true) }} />}
    </div>
  )
}
