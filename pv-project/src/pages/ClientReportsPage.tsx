import { useMemo, useState } from 'react'
import { ArrowUpRight, ClipboardCheck, Image as ImageIcon, Search } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import ModalFrame from '../components/ui/ModalFrame'
import { ClientEmptyState, ClientPageHeader } from '../components/client/ClientUI'
import { useClientData } from '../contexts/ClientDataContext'
import type { ClientReport } from '../data/client'
import '../styles/dashboard.css'
import '../styles/client.css'

export default function ClientReportsPage() {
  const globalQuery = useOutletContext<string>()
  const { reports, reportsUnavailable } = useClientData()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [selected, setSelected] = useState<ClientReport | null>(null)
  const [photo, setPhoto] = useState<{ src: string; alt: string } | null>(null)
  const term = `${globalQuery} ${search}`.trim().toLowerCase()
  const filtered = useMemo(() => reports.filter((report) => (!term || `${report.id} ${report.project} ${report.projectId} ${report.technician} ${report.summary}`.toLowerCase().includes(term)) && (filter === 'All statuses' || report.status === filter)), [reports, term, filter])

  return <div className="client-page dashboard-page"><ClientPageHeader title="Technician reports" subtitle="Read work notes and photos shared by your technician team." icon={ClipboardCheck} />
    <div className="client-readonly-note"><span><ImageIcon size={16} /></span><p>{reportsUnavailable ? 'The current backend does not expose technician reports to client accounts. No sample reports are shown.' : 'Reports are read only in the client portal.'}</p></div>
    <Panel title="Intervention reports" subtitle={`${filtered.length} reports for your projects`} className="client-panel client-list-panel"><div className="client-filter-bar"><label className="client-search"><Search size={16} /><input aria-label="Search technician reports" placeholder="Search report, technician or project" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="client-filter"><span>Validation status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{['All statuses', 'Awaiting validation', 'Corrections requested', 'Validated'].map((value) => <option key={value}>{value}</option>)}</select></label></div>
      {filtered.length ? <div className="client-report-list">{filtered.map((report) => <article className="client-report-card" key={report.id}><div className="client-report-card__head"><span className="client-report-icon"><ClipboardCheck size={17} /></span><div><span className="client-card-eyebrow">{report.id} · {report.type}</span><h3>{report.project}</h3><small>{report.projectId} · {report.technician} · {report.submitted}</small></div><StatusBadge status={report.status} /></div><p className="client-report-card__summary">{report.summary}</p><div className="client-report-card__photos">{report.photos.map((item) => <button type="button" key={`${report.id}-${item.label}`} onClick={() => setPhoto({ src: item.src, alt: item.alt })} aria-label={`View photo: ${item.label}`}><img src={item.src} alt={item.alt} loading="lazy" /><span>{item.label}</span></button>)}</div>{report.managerNote && <div className={`client-report-manager-note ${report.status === 'Corrections requested' ? 'is-correction' : ''}`}><strong>{report.status === 'Corrections requested' ? 'Manager correction request' : 'Manager review note'}</strong><p>{report.managerNote}</p></div>}<div className="client-report-card__footer"><span>Observations: {report.observations}</span><button className="button button--outline button--small" type="button" onClick={() => setSelected(report)}>Read report <ArrowUpRight size={14} /></button></div></article>)}</div> : <ClientEmptyState title="No reports match" detail="Reports shared by your technicians will appear here with their review status." />}</Panel>
    {selected && <ModalFrame title={selected.project} eyebrow={`Technician report · ${selected.id}`} onClose={() => setSelected(null)} className="client-report-modal"><div className="client-report-modal__meta"><StatusBadge status={selected.status} /><span>{selected.technician} · {selected.submitted}</span></div><h3 className="client-subheading">Work completed</h3><p className="client-report-modal__text">{selected.summary}</p><h3 className="client-subheading">Technician observations</h3><p className="client-report-modal__text">{selected.observations}</p>{selected.managerNote && <div className={`client-report-manager-note ${selected.status === 'Corrections requested' ? 'is-correction' : ''}`}><strong>{selected.status === 'Corrections requested' ? 'Correction requested by Project Manager' : 'Manager validation'}</strong><p>{selected.managerNote}</p></div>}<h3 className="client-subheading">Intervention photos</h3><div className="client-report-photo-grid">{selected.photos.map((item) => <button key={item.label} type="button" onClick={() => setPhoto({ src: item.src, alt: item.alt })}><img src={item.src} alt={item.alt} /><span>{item.label}</span></button>)}</div><p className="client-form-note">Photos and report content are shared for viewing. Clients cannot change the report or validate the intervention.</p></ModalFrame>}
    {photo && <ModalFrame title="Intervention photo" eyebrow="Technician evidence" onClose={() => setPhoto(null)} className="client-photo-modal"><img className="client-photo-large" src={photo.src} alt={photo.alt} /><p>{photo.alt}</p></ModalFrame>}
  </div>
}
