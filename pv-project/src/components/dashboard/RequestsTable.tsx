import { ArrowDownToLine, ArrowUpRight, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { displayDate, displayEnum } from '../../api/adminData'
import type { RequestRecord } from '../../data/adminDashboard'
import Panel from '../ui/Panel'
import StatusBadge from '../ui/StatusBadge'

const filters = [
  { label: 'All requests', status: '' },
  { label: 'Submitted', status: 'SUBMITTED' },
  { label: 'Assigned', status: 'ASSIGNED_TO_PROJECT_MANAGER' },
  { label: 'Site visit', status: 'SITE_VISIT_SCHEDULED' },
  { label: 'Study complete', status: 'TECHNICAL_STUDY_COMPLETED' },
] as const

function downloadRequests(records: RequestRecord[]) {
  const rows = [['Request ID', 'Client', 'City', 'Installation', 'Submitted', 'Manager', 'Status'], ...records.map((record) => [String(record.id), record.client, record.city, record.installation, displayDate(record.submitted), record.manager, displayEnum(record.status)])]
  const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'admin-requests.csv'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

type RequestsTableProps = {
  query: string
  requests: RequestRecord[]
}

export default function RequestsTable({ query, requests }: RequestsTableProps) {
  const [filter, setFilter] = useState<string>('')
  const [selectedRequest, setSelectedRequest] = useState<RequestRecord | null>(null)
  const filteredRequests = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return requests.filter((request) => {
      const matchesFilter = !filter || request.status === filter
      const searchable = `${request.id} ${request.client} ${request.city} ${request.installation} ${request.manager} ${displayEnum(request.status)}`.toLowerCase()
      return matchesFilter && (!normalizedQuery || searchable.includes(normalizedQuery))
    })
  }, [filter, query, requests])

  return (
    <Panel
      title="Recent requests"
      subtitle="Latest requests recorded by the platform"
      className="requests-panel"
      action={<button type="button" className="button button--quiet button--small" onClick={() => downloadRequests(filteredRequests)} disabled={!filteredRequests.length}><ArrowDownToLine size={15} /> Export</button>}
    >
      <div className="request-toolbar">
        <div className="request-filters" role="tablist" aria-label="Filter requests">
          {filters.map((option) => <button type="button" role="tab" aria-selected={filter === option.status} className={filter === option.status ? 'is-selected' : ''} key={option.status || option.label} onClick={() => setFilter(option.status)}>{option.label}</button>)}
        </div>
        <span className="request-result-count">{filteredRequests.length} of {requests.length}</span>
      </div>
      {filteredRequests.length > 0 ? (
        <div className="table-scroll">
          <table className="requests-table">
            <thead><tr><th>Request / client</th><th>Installation</th><th>Submitted</th><th>Manager</th><th>Status</th><th><span className="sr-only">Details</span></th></tr></thead>
            <tbody>
              {filteredRequests.map((request) => (
                <tr key={request.id}>
                  <td><div className="request-client"><span className="client-avatar">{request.initials}</span><span><strong>{request.client}</strong><small>#{request.id} <i /> {request.city}</small></span></div></td>
                  <td className="request-installation">{request.installation}</td>
                  <td className="request-date">{displayDate(request.submitted)}</td>
                  <td><span className="manager-name">{request.manager}</span></td>
                  <td><StatusBadge status={displayEnum(request.status)} /></td>
                  <td><button className="row-action" type="button" aria-label={`View request ${request.id}`} onClick={() => setSelectedRequest(request)}><ArrowUpRight size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state"><span><Search size={18} /></span><strong>{requests.length ? 'No matching requests' : 'No requests yet'}</strong><p>{requests.length ? 'Try another search or clear the current filter.' : 'Requests will appear here when they are saved in the platform.'}</p>{requests.length > 0 && <button className="text-button" type="button" onClick={() => setFilter('')}>Reset filters <X size={14} /></button>}</div>
      )}
      <Link className="table-footer-link" to="/admin/requests">Open all requests <ArrowUpRight size={15} /></Link>

      {selectedRequest && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelectedRequest(null)}>
          <section className="request-modal" role="dialog" aria-modal="true" aria-labelledby="request-modal-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="request-modal__top"><span className="request-modal__id">Request #{selectedRequest.id}</span><button className="icon-button" type="button" aria-label="Close request details" onClick={() => setSelectedRequest(null)}><X size={18} /></button></div>
            <h2 id="request-modal-title">{selectedRequest.client}</h2>
            <p>{selectedRequest.installation} · {selectedRequest.city}</p>
            <div className="request-modal__facts"><div><span>Received</span><strong>{displayDate(selectedRequest.submitted)}</strong></div><div><span>Assigned manager</span><strong>{selectedRequest.manager}</strong></div></div>
            <div className="request-modal__status"><span>Current status</span><StatusBadge status={displayEnum(selectedRequest.status)} /></div>
          </section>
        </div>
      )}
    </Panel>
  )
}
