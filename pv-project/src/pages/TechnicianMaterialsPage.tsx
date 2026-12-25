import { useMemo, useState } from 'react'
import { ArrowUpRight, ClipboardList, PackagePlus, Search } from 'lucide-react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { TechnicianEmptyState, TechnicianPageHeader } from '../components/technician/TechnicianUI'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import { useTechnicianData } from '../contexts/TechnicianDataContext'
import '../styles/dashboard.css'
import '../styles/technician.css'

export default function TechnicianMaterialsPage() {
  const { missions, materials, inventory, submitMaterialRequest } = useTechnicianData()
  const globalQuery = useOutletContext<string>()
  const [searchParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [query, setQuery] = useState('')
  const [missionId, setMissionId] = useState(searchParams.get('mission') ?? '')
  const [itemId, setItemId] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [justification, setJustification] = useState('')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(false)
  const [notice, setNotice] = useState('')

  const assignedMissions = missions
  const filteredMaterials = useMemo(() => materials.filter((request) => {
    const matchesStatus = statusFilter === 'All statuses' || request.status === statusFilter
    const haystack = `${request.id} ${request.item} ${request.client} ${request.projectId}`.toLowerCase()
    const localMatches = haystack.includes(query.toLowerCase().trim())
    const globalMatches = !globalQuery.trim() || haystack.includes(globalQuery.toLowerCase().trim())
    return matchesStatus && localMatches && globalMatches
  }), [globalQuery, materials, query, statusFilter])
  const selectedMission = assignedMissions.find((mission) => mission.id === missionId)
  const selectedItem = inventory.find((stockItem) => String(stockItem.id) === itemId)

  const reviewRequest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const count = Number(quantity)
    if (!selectedMission) return setError('Choose one of your assigned missions.')
    if (!selectedItem) return setError('Choose an inventory item.')
    if (!Number.isFinite(count) || count < 1 || count > (selectedItem.quantityAvailable ?? 9999)) return setError(`Quantity must be available in stock (up to ${selectedItem.quantityAvailable}).`)
    if (justification.trim().length < 12) return setError('Add a short justification of at least 12 characters.')
    setError('')
    setConfirmation(true)
  }

  const submit = async () => {
    if (!selectedMission) return
    try { await submitMaterialRequest({ missionId: selectedMission.id, itemId: Number(itemId), item: selectedItem?.name ?? '', quantity: Number(quantity), unit: selectedItem?.unit ?? '', justification: justification.trim() }) }
    catch { setError('The material request could not be submitted.'); setConfirmation(false); return }
    setItemId('')
    setQuantity('1')
    setJustification('')
    setStatusFilter('All statuses')
    setQuery('')
    setNotice('Request submitted. Your Project Manager must approve or reject it before collection.')
    setConfirmation(false)
  }

  return (
    <div className="technician-page tech-section-page">
      <TechnicianPageHeader title="Material requests" subtitle="Request equipment for assigned field work and track manager decisions." icon={PackagePlus} />
      <div className="tech-material-layout">
        <Panel title="Request equipment" subtitle="Requests go to your Project Manager for review" className="tech-panel tech-request-form-panel">
          <form className="tech-request-form" onSubmit={reviewRequest} noValidate>
            <label className="tech-form-field"><span>Assigned mission</span><select value={missionId} onChange={(event) => setMissionId(event.target.value)}><option value="">Choose a mission</option>{assignedMissions.map((mission) => <option value={mission.id} key={mission.id}>{mission.id} · {mission.client}</option>)}</select></label>
            {selectedMission && <div className="tech-selected-mission"><ClipboardList size={15} /><span><strong>{selectedMission.projectId}</strong> · {selectedMission.type} · {selectedMission.city}</span><Link to={`/technician/missions/${selectedMission.id}`}>Mission details <ArrowUpRight size={13} /></Link></div>}
            <label className="tech-form-field"><span>Material or equipment</span><select value={itemId} onChange={(event) => setItemId(event.target.value)}><option value="">Choose an inventory item</option>{inventory.filter((stockItem) => stockItem.active).map((stockItem) => <option key={stockItem.id} value={stockItem.id}>{stockItem.name} · {stockItem.quantityAvailable} {stockItem.unit} available</option>)}</select></label>
            <div className="tech-form-row"><label className="tech-form-field"><span>Quantity</span><input type="number" min="1" max={selectedItem?.quantityAvailable ?? 9999} step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label><label className="tech-form-field"><span>Unit</span><input value={selectedItem?.unit ?? 'Choose an item'} readOnly /></label></div>
            <label className="tech-form-field"><span>Why is it needed?</span><textarea rows={4} value={justification} maxLength={500} onChange={(event) => setJustification(event.target.value)} placeholder="Describe the site need and how it supports the assigned work." /><small>{justification.length}/500 · at least 12 characters</small></label>
            {error && <p className="tech-form-error" role="alert">{error}</p>}
            {notice && <p className="tech-inline-success" role="status">{notice}</p>}
            <button className="button button--primary tech-touch-button" type="submit"><PackagePlus size={16} /> Submit for manager review</button>
            <p className="tech-form-note">Technicians cannot approve their own requests. Pending, approved, rejected and delivered updates appear in the request history.</p>
          </form>
        </Panel>

        <Panel title="Required for your missions" subtitle="Equipment listed on assigned intervention checklists" className="tech-panel tech-required-materials-panel">
          <div className="tech-required-list">{assignedMissions.slice(0, 4).map((mission) => <article className="tech-required-mission" key={mission.id}><header><span><strong>{mission.client}</strong><small>{mission.projectId} · {mission.type} · {mission.date}</small></span><Link to={`/technician/missions/${mission.id}`} aria-label={`View ${mission.client} mission`}><ArrowUpRight size={15} /></Link></header><div>{mission.equipment.length ? mission.equipment.slice(0, 3).map((equipment) => <span key={equipment}><i />{equipment}</span>) : <span>Required materials are not listed by this API.</span>}</div></article>)}</div>
        </Panel>
      </div>

      <Panel title="Request history" subtitle={`${filteredMaterials.length} of ${materials.length} equipment requests`} className="tech-panel tech-material-history-panel">
        <div className="tech-filter-bar"><label className="tech-search-field"><Search size={15} /><input aria-label="Search material requests" placeholder="Search materials, project or client" value={query} onChange={(event) => setQuery(event.target.value)} /></label><label className="tech-filter-select"><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>{['All statuses', 'Pending', 'Approved', 'Rejected', 'Delivered'].map((status) => <option key={status}>{status}</option>)}</select></label></div>
        {filteredMaterials.length ? <div className="tech-material-request-list">{filteredMaterials.map((request) => <article className="tech-material-request-card" key={request.id}><div className="tech-material-request-main"><span className="tech-request-icon"><PackagePlus size={17} /></span><div><div className="tech-material-title"><strong>{request.item}</strong><StatusBadge status={request.status} /></div><p>{request.quantity} {request.unit} · {request.client} · {request.projectId}</p><small>{request.id} · Requested {request.requestedAt}</small>{request.managerNote && <div className={`tech-manager-note ${request.status.toLowerCase()}`}>{request.status === 'Rejected' ? 'Manager response' : 'Manager note'}: {request.managerNote}</div>}</div></div><Link className="tech-request-mission-link" to={`/technician/missions/${request.missionId}`}>View mission <ArrowUpRight size={14} /></Link></article>)}</div> : <TechnicianEmptyState title="No requests match" detail="Adjust the search or status filter to see other equipment requests." />}
      </Panel>
      {confirmation && <ConfirmDialog title="Submit material request?" description={`${quantity} ${selectedItem?.unit ?? 'units'} of ${selectedItem?.name ?? 'the selected item'} will be sent to your Project Manager for review against ${selectedMission?.projectId}. You cannot approve this request yourself.`} confirmLabel="Submit request" onCancel={() => setConfirmation(false)} onConfirm={() => { void submit() }} />}
    </div>
  )
}
