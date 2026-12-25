import { useMemo, useState } from 'react'
import { ArrowUpRight, Check, FileText, Search, X } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import ModalFrame from '../components/ui/ModalFrame'
import { ClientEmptyState, ClientPageHeader } from '../components/client/ClientUI'
import { useClientData } from '../contexts/ClientDataContext'
import type { ClientQuotation, ClientQuotationStatus } from '../data/client'
import { clientQuotationTotal } from '../data/client'
import { clientMoney } from '../utils/clientFormat'
import '../styles/dashboard.css'
import '../styles/client.css'

export default function ClientQuotationsPage() {
  const globalQuery = useOutletContext<string>()
  const { quotations, updateQuotationStatus } = useClientData()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [selected, setSelected] = useState<ClientQuotation | null>(null)
  const [pending, setPending] = useState<{ quote: ClientQuotation; status: ClientQuotationStatus } | null>(null)
  const [error, setError] = useState('')
  const term = `${globalQuery} ${search}`.trim().toLowerCase()
  const filtered = useMemo(() => quotations.filter((quote) => (!term || `${quote.id} ${quote.title} ${quote.kind} ${quote.requestId}`.toLowerCase().includes(term)) && (filter === 'All statuses' || quote.status === filter)), [quotations, term, filter])
  const confirmDecision = async () => { if (!pending) return; try { await updateQuotationStatus(pending.quote.id, pending.status); setSelected(null); setPending(null); setError('') } catch { setError('The quotation response was not saved. Please try again.') } }
  const statusOptions = ['All statuses', ...new Set(quotations.map((quote) => quote.status))]

  return <div className="client-page dashboard-page"><ClientPageHeader title="Quotations" subtitle="Review your equipment and service costs before deciding." icon={FileText} />
    <Panel title="Your quotations" subtitle={`${filtered.length} quotations returned by the Commercial API`} className="client-panel client-list-panel"><div className="client-filter-bar"><label className="client-search"><Search size={16} /><input aria-label="Search quotations" placeholder="Search quotation or request" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="client-filter"><span>Status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{statusOptions.map((value) => <option key={value}>{value}</option>)}</select></label></div>
      {filtered.length ? <div className="client-quote-list">{filtered.map((quote) => <article className="client-quote-card" key={quote.id}><div className="client-quote-card__head"><span className="client-project-token">Q</span><div><span className="client-card-eyebrow">{quote.id} · Request {quote.requestId}</span><h3>{quote.title}</h3><small>{quote.kind} · Valid until {quote.validUntil}</small></div><strong className="client-quote-total">{clientMoney(clientQuotationTotal(quote), quote.currency)}</strong></div><div className="client-quote-card__footer"><StatusBadge status={quote.status} /><span>{quote.lines.length} line items · Created {quote.created}</span><button className="button button--outline button--small" type="button" onClick={() => setSelected(quote)}>View breakdown <ArrowUpRight size={14} /></button></div></article>)}</div> : <ClientEmptyState title="No quotations match" detail="Your project team will add quotations to this list after reviewing a request." />}</Panel>
    <div className="client-quote-policy"><span><Check size={16} /></span><p>Approving a quotation records your decision only. It does not collect payment. Installation work still requires finance to verify the 20% advance; maintenance uses its agreed service workflow.</p></div>
    {selected && <ModalFrame title={selected.title} eyebrow={`${selected.id} · ${selected.kind} quotation`} onClose={() => setSelected(null)} className="client-quote-modal" actions={<button className="button button--quiet" type="button" onClick={() => setSelected(null)}>Close</button>}><div className="client-quote-modal__summary"><StatusBadge status={selected.status} /><span>Valid until {selected.validUntil}</span></div><div className="client-quote-table"><div className="client-quote-table__head"><span>Equipment and work</span><span>Qty</span><span>Amount</span></div>{selected.lines.map((line) => <div className="client-quote-table__row" key={line.id}><span><strong>{line.item}</strong><small>{line.category} · {clientMoney(line.unitPrice, selected.currency)} each</small></span><span>{line.quantity}</span><strong>{clientMoney(line.lineTotal, selected.currency)}</strong></div>)}<div className="client-quote-table__total"><span>Total quotation</span><strong>{clientMoney(clientQuotationTotal(selected), selected.currency)}</strong></div></div><p className="client-quote-notes">{selected.notes}</p>{selected.status === 'Pending client' && <div className="client-quote-actions"><button className="button button--outline" type="button" onClick={() => setPending({ quote: selected, status: 'Rejected' })}><X size={15} /> Decline</button><button className="button button--primary" type="button" onClick={() => setPending({ quote: selected, status: 'Accepted' })}><Check size={15} /> Accept quotation</button></div>}</ModalFrame>}
    {error && <p className="client-form-error" role="alert">{error}</p>}
    {pending && <ConfirmDialog title={pending.status === 'Accepted' ? 'Accept this quotation?' : 'Decline this quotation?'} description={pending.status === 'Accepted' ? `Your approval for ${pending.quote.id} will be saved. It does not record a payment. Installation work still waits until the 20% advance is paid; maintenance keeps its own terms.` : `Your decision for ${pending.quote.id} will be saved for the project team.`} confirmLabel={pending.status === 'Accepted' ? 'Confirm acceptance' : 'Confirm decline'} tone={pending.status === 'Rejected' ? 'danger' : 'normal'} onCancel={() => setPending(null)} onConfirm={() => { void confirmDecision() }} />}
  </div>
}
