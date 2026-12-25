import { useEffect, useMemo, useState } from 'react'
import { ArrowDownToLine, CreditCard, FileText, Search } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import ModalFrame from '../components/ui/ModalFrame'
import { ClientEmptyState, ClientPageHeader } from '../components/client/ClientUI'
import { useClientData } from '../contexts/ClientDataContext'
import type { ClientInvoice } from '../data/client'
import { getInvoicePdf } from '../api/business'
import { getApiErrorMessage } from '../api/errors'
import { clientMoney, clientMoneyTotals } from '../utils/clientFormat'
import '../styles/dashboard.css'
import '../styles/client.css'

export default function ClientPaymentsPage() {
  const globalQuery = useOutletContext<string>()
  const { payments, invoices } = useClientData()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [selectedInvoice, setSelectedInvoice] = useState<ClientInvoice | null>(null)
  const [pdfUrl, setPdfUrl] = useState('')
  const [previewLoading, setPreviewLoading] = useState(false)
  const [error, setError] = useState('')
  const term = `${globalQuery} ${search}`.trim().toLowerCase()
  const filteredPayments = useMemo(() => payments.filter((payment) => (!term || `${payment.id} ${payment.projectId} ${payment.label} ${payment.note}`.toLowerCase().includes(term)) && (filter === 'All statuses' || payment.status === filter)), [payments, term, filter])
  const paidItems = payments.filter((payment) => payment.status === 'Paid')
  const openItems = payments.filter((payment) => payment.status !== 'Paid')
  const paid = clientMoneyTotals(paidItems)
  const awaiting = clientMoneyTotals(openItems)
  const statusOptions = ['All statuses', ...new Set(payments.map((payment) => payment.status))]

  useEffect(() => () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl) }, [pdfUrl])

  const downloadInvoice = async (invoice: ClientInvoice) => {
    setError('')
    try {
      const pdf = await getInvoicePdf(invoice.apiId)
      const url = URL.createObjectURL(pdf)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `${invoice.id}.pdf`
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (cause) { setError(getApiErrorMessage(cause, 'The invoice PDF could not be downloaded.')) }
  }

  const openPreview = async (invoice: ClientInvoice) => {
    setSelectedInvoice(invoice)
    setPreviewLoading(true)
    setError('')
    try { setPdfUrl(URL.createObjectURL(await getInvoicePdf(invoice.apiId))) }
    catch (cause) { setError(getApiErrorMessage(cause, 'The invoice PDF could not be loaded.')) }
    finally { setPreviewLoading(false) }
  }

  const closePreview = () => { setSelectedInvoice(null); setPdfUrl('') }

  return <div className="client-page dashboard-page"><ClientPageHeader title="Payments & invoices" subtitle="Review backend payment-term and issued invoice records." icon={CreditCard} />
    <div className="client-payment-metrics"><div><span className="client-payment-metric-icon is-green"><CreditCard size={17} /></span><small>Paid payment terms</small><strong>{paid}</strong><em>Confirmed in Commercial-Service</em></div><div><span className="client-payment-metric-icon is-gold"><FileText size={17} /></span><small>Open payment terms</small><strong>{awaiting}</strong><em>Amounts from saved quote terms</em></div></div>
    <Panel title="Payment terms and records" subtitle="The backend records payment status; it does not process card or bank payments." className="client-panel client-list-panel"><div className="client-filter-bar"><label className="client-search"><Search size={16} /><input aria-label="Search payment terms" placeholder="Search term or project" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="client-filter"><span>Status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{statusOptions.map((value) => <option key={value}>{value}</option>)}</select></label></div>
      {filteredPayments.length ? <div className="client-payment-list">{filteredPayments.map((payment) => <article className="client-payment-row" key={payment.id}><span className={`client-payment-row__icon ${payment.status === 'Paid' ? 'is-paid' : ''}`}><CreditCard size={16} /></span><div className="client-payment-row__copy"><strong>{payment.label}</strong><small>{payment.id} · {payment.projectId} · {payment.date}{payment.method ? ` · ${payment.method}` : ''}</small><p>{payment.note}</p></div><strong className="client-payment-row__amount">{clientMoney(payment.amount, payment.currency)}</strong><StatusBadge status={payment.status} /></article>)}</div> : <ClientEmptyState title="No payment terms or records" detail="Payment terms appear here after a quotation is created. No sample payments are displayed." />}</Panel>
    <Panel title="Issued invoices" subtitle="PDF files are fetched from Commercial-Service" className="client-panel client-list-panel">{invoices.length ? <div className="client-invoice-list">{invoices.map((invoice) => <article className="client-invoice-row" key={invoice.id}><span className="client-invoice-icon"><FileText size={17} /></span><div><strong>{invoice.label}</strong><small>{invoice.id} · {invoice.projectId} · Issued {invoice.issued}</small></div><strong>{clientMoney(invoice.amount, invoice.currency)}</strong><StatusBadge status={invoice.status} /><div className="client-invoice-actions"><button className="button button--outline button--small" type="button" onClick={() => { void openPreview(invoice) }}>Preview PDF</button><button className="button button--quiet button--small" type="button" onClick={() => { void downloadInvoice(invoice) }} aria-label={`Download invoice ${invoice.id}`}><ArrowDownToLine size={14} /> Download</button></div></article>)}</div> : <ClientEmptyState title="No invoices yet" detail="Issued invoices returned for your account will appear here." />}</Panel>
    <div className="client-payment-policy"><strong>Payment workflow</strong><p>Installation uses the backend 20% acceptance term and 80% completion term. Maintenance uses its saved custom payment terms. Accepting a quotation does not make a payment.</p><span>There is no payment-provider integration in the current backend.</span></div>
    {error && <p className="client-form-error" role="alert">{error}</p>}
    {selectedInvoice && <ModalFrame title={selectedInvoice.label} eyebrow={`Invoice PDF · ${selectedInvoice.id}`} onClose={closePreview} className="client-invoice-modal" actions={<button className="button button--quiet" type="button" onClick={closePreview}>Close</button>}>{previewLoading ? <p className="client-form-note">Loading invoice PDF…</p> : pdfUrl ? <iframe title={`Invoice ${selectedInvoice.id}`} src={pdfUrl} style={{ width: 'min(76vw, 920px)', height: '70vh', border: 0 }} /> : <p className="client-form-error">{error || 'The invoice PDF is unavailable.'}</p>}</ModalFrame>}
  </div>
}
