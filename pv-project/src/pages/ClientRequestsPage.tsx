import { useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, ClipboardList, Plus, Search } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import ModalFrame from '../components/ui/ModalFrame'
import { ClientEmptyState, ClientPageHeader } from '../components/client/ClientUI'
import { useClientData } from '../contexts/ClientDataContext'
import { clientInstallationTypes, type ClientRequest, type ClientRequestKind } from '../data/client'
import '../styles/dashboard.css'
import '../styles/client.css'

export default function ClientRequestsPage() {
  const globalQuery = useOutletContext<string>()
  const { requests, createRequest } = useClientData()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All statuses')
  const [kind, setKind] = useState('All types')
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState<ClientRequest | null>(null)
  const [formKind, setFormKind] = useState<ClientRequestKind>('Installation')
  const [installationType, setInstallationType] = useState(clientInstallationTypes[0])
  const [system, setSystem] = useState('')
  const [city, setCity] = useState('')
  const [siteAddress, setSiteAddress] = useState('')
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')
  const term = `${globalQuery} ${search}`.trim().toLowerCase()
  const filtered = useMemo(() => requests.filter((request) => (!term || `${request.id} ${request.kind} ${request.installationType ?? ''} ${request.maintenanceType ?? ''} ${request.system} ${request.location} ${request.summary}`.toLowerCase().includes(term)) && (status === 'All statuses' || request.status === status) && (kind === 'All types' || request.kind === kind)), [requests, term, status, kind])

  const [submitting, setSubmitting] = useState(false)
  const submitRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!system.trim() || !city.trim() || !siteAddress.trim() || summary.trim().length < 12) { setError('Add a system or equipment detail, city, site address, and a description of at least 12 characters.'); return }
    setSubmitting(true)
    try {
      await createRequest({ kind: formKind, installationType: formKind === 'Installation' ? installationType : undefined, city: city.trim(), siteAddress: siteAddress.trim(), summary: `${system.trim()} — ${summary.trim()}` })
      setShowForm(false); setError(''); setSystem(''); setCity(''); setSiteAddress(''); setSummary('')
    } catch { setError('The request could not be saved. Check the fields and try again.') }
    finally { setSubmitting(false) }
  }

  return <div className="client-page dashboard-page">
    <ClientPageHeader title="My requests" subtitle="Follow installation enquiries and maintenance service from submission to closeout." icon={ClipboardList} action={<button className="button button--primary" type="button" onClick={() => setShowForm(true)}><Plus size={15} /> New request</button>} />
    <div className="client-request-notice"><span>i</span><p>Installation enquiries and maintenance service use separate workflows. Submitting a request does not create a project or start any payment.</p></div>
    <Panel title="Your requests" subtitle={`${filtered.length} of ${requests.length} requests shown`} className="client-panel client-list-panel">
      <div className="client-filter-bar"><label className="client-search"><Search size={16} /><input aria-label="Search requests" placeholder="Search request, system or location" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="client-filter"><span>Type</span><select value={kind} onChange={(event) => setKind(event.target.value)}>{['All types', 'Installation', 'Maintenance'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="client-filter"><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}>{['All statuses', ...new Set(requests.map((request) => request.status))].map((value) => <option key={value}>{value}</option>)}</select></label></div>
      {filtered.length ? <div className="client-request-list">{filtered.map((request) => <article className="client-request-card" key={request.id}><div className="client-request-card__main"><span className={`client-project-token ${request.kind === 'Maintenance' ? 'client-project-token--service' : ''}`}>{request.kind === 'Installation' ? 'PV' : 'SV'}</span><div><div className="client-request-card__title"><h3>{request.installationType ?? request.maintenanceType ?? 'Maintenance request'}</h3><StatusBadge status={request.status} /></div><p>{request.id} · {request.kind} · {request.system}</p><small>{request.location} · Submitted {request.submitted}</small></div></div><div className="client-request-card__actions"><button className="button button--outline button--small" type="button" onClick={() => setSelected(request)}>View details <ArrowUpRight size={14} /></button></div></article>)}</div> : <ClientEmptyState title="No requests match" detail="Change your search or filters, or submit a new service request." action={<button className="button button--primary" type="button" onClick={() => setShowForm(true)}>Create a request</button>} />}
    </Panel>
    {showForm && <ModalFrame title="New service request" eyebrow="Client request" onClose={() => { setShowForm(false); setError('') }} className="client-form-modal" actions={<><button className="button button--quiet" type="button" onClick={() => setShowForm(false)}>Cancel</button><button className="button button--primary" type="submit" form="client-request-form" disabled={submitting}>{submitting ? 'Saving…' : 'Submit request'}</button></>}><form id="client-request-form" className="client-form" onSubmit={submitRequest}><p className="client-form-intro">Tell the project team what you need. Your request is stored on your client account.</p><div className="client-form-grid"><label>Request type<select value={formKind} onChange={(event) => setFormKind(event.target.value as ClientRequestKind)}><option>Installation</option><option>Maintenance</option></select></label>{formKind === 'Installation' && <label>Installation type<select value={installationType} onChange={(event) => setInstallationType(event.target.value as typeof installationType)}>{clientInstallationTypes.map((value) => <option key={value}>{value}</option>)}</select></label>}<label>System or equipment detail<input required minLength={3} value={system} onChange={(event) => setSystem(event.target.value)} placeholder="e.g. 8 kW rooftop system" /></label><label>City<input required value={city} onChange={(event) => setCity(event.target.value)} /></label><label className="client-form-grid__wide">Site address<input required minLength={5} value={siteAddress} onChange={(event) => setSiteAddress(event.target.value)} /></label><label className="client-form-grid__wide">What should the team know?<textarea required minLength={12} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Describe the installation or maintenance need" rows={4} /></label></div>{error && <p className="client-form-error" role="alert">{error}</p>}<p className="client-form-note">The backend stores the maintenance request and description but does not have a separate maintenance subtype field.</p></form></ModalFrame>}
    {selected && <ModalFrame title={selected.installationType ?? selected.maintenanceType ?? 'Request details'} eyebrow={selected.id} onClose={() => setSelected(null)} className="client-detail-modal"><StatusBadge status={selected.status} /><p className="client-detail-summary">{selected.summary}</p><dl className="client-detail-grid"><div><dt>Request type</dt><dd>{selected.kind}</dd></div><div><dt>System</dt><dd>{selected.system}</dd></div><div><dt>Site location</dt><dd>{selected.siteAddress}</dd></div><div><dt>Submitted</dt><dd>{selected.submitted}</dd></div></dl><h3 className="client-subheading">Request history</h3><ol className="client-history">{selected.history.map((item, index) => <li key={`${item.title}-${index}`} className={item.done ? 'is-done' : ''}><span /><div><strong>{item.title}</strong><small>{item.date}</small><p>{item.detail}</p></div></li>)}</ol></ModalFrame>}
  </div>
}
