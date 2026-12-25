import { useMemo } from 'react'
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, ClipboardList, CreditCard, FileText, Plus, SunMedium } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import { ClientEmptyState, ClientProjectProgressCard } from '../components/client/ClientUI'
import { useClientData } from '../contexts/ClientDataContext'
import { clientMoneyTotals } from '../utils/clientFormat'
import '../styles/dashboard.css'
import '../styles/client.css'

export default function ClientDashboard() {
  const query = useOutletContext<string>()
  const { profile, requests, projects, quotations, payments } = useClientData()
  const term = query.trim().toLowerCase()
  const visibleProjects = useMemo(() => projects.filter((project) => !term || `${project.id} ${project.title} ${project.system}`.toLowerCase().includes(term)), [projects, term])
  const pendingRequestCount = requests.filter((request) => ['Under review', 'Site visit booked', 'Study in progress'].includes(request.status)).length
  const pendingQuotes = quotations.filter((quote) => quote.status === 'Pending client').length
  const duePayments = payments.filter((payment) => payment.status !== 'Paid')
  const nextMilestones = projects.flatMap((project) => project.milestones.filter((milestone) => milestone.state === 'In progress' || milestone.state === 'Upcoming' || milestone.state === 'Awaiting payment').map((milestone) => ({ ...milestone, projectId: project.id, projectTitle: project.title, kind: project.kind }))).slice(0, 4)
  const recentUpdates = requests.flatMap((request) => request.history.slice(-1).map((item, index) => ({ id: `${request.id}-${index}`, title: item.title, detail: `${request.id} · ${request.kind}`, time: item.date }))).slice(0, 4)
  const metricItems = [
    { label: 'Active projects', value: projects.filter((project) => !['Completed', 'Cancelled'].includes(project.status)).length, note: 'Installation and service work', icon: BriefcaseBusiness, tone: 'green', path: '/client/projects' },
    { label: 'Requests in review', value: pendingRequestCount, note: 'Updates from your project team', icon: ClipboardList, tone: 'gold', path: '/client/requests' },
    { label: 'Quotations to review', value: pendingQuotes, note: 'Your decision is needed', icon: FileText, tone: 'blue', path: '/client/quotations' },
    { label: 'Payments to follow', value: duePayments.length, note: 'No payment is collected here', icon: CreditCard, tone: 'mint', path: '/client/payments' },
  ]

  return <div className="dashboard-page client-page client-dashboard">
    <div className="client-welcome"><div className="client-welcome__sun"><SunMedium size={21} /></div><div><h1>My solar workspace</h1><p>Projects, service requests and next steps for {profile.name}.</p></div><Link className="button button--primary" to="/client/requests"><Plus size={15} /> New request</Link></div>
    <div className="client-metric-grid">{metricItems.map(({ label, value, note, icon: Icon, tone, path }) => <Link className="client-metric-card" to={path} key={label}><span className={`client-metric-icon client-metric-icon--${tone}`}><Icon size={18} /></span><span className="client-metric-copy"><small>{label}</small><strong>{value}</strong><em>{note}</em></span><ArrowUpRight className="client-metric-arrow" size={15} /></Link>)}</div>
    <div className="client-dashboard-grid client-dashboard-grid--main">
      <Panel title="Project progress" subtitle="A clear view of work in your delivery journey" action={<Link className="client-panel-link" to="/client/projects">All projects <ArrowRight size={14} /></Link>} className="client-panel client-projects-panel">
        {visibleProjects.length ? <div className="client-project-cards">{visibleProjects.slice(0, 3).map((project) => <ClientProjectProgressCard key={project.id} project={project} compact />)}</div> : <ClientEmptyState title="No matching projects" detail="Try another search term to find one of your projects." />}
      </Panel>
      <Panel title="Upcoming milestones" subtitle="Dates and next decisions" className="client-panel">
        {nextMilestones.length ? <div className="client-milestone-list">{nextMilestones.map((milestone) => <div className="client-milestone" key={`${milestone.projectId}-${milestone.label}`}><span className={`client-milestone__icon ${milestone.state === 'Awaiting payment' ? 'is-gold' : ''}`}><CalendarDays size={16} /></span><span><strong>{milestone.label}</strong><small>{milestone.projectTitle} · {milestone.projectId}</small></span><StatusBadge status={milestone.state === 'Awaiting payment' ? 'Due after validation' : milestone.state} /><em>{milestone.date}</em></div>)}</div> : <ClientEmptyState title="Nothing scheduled" detail="Upcoming project milestones will show here." />}
      </Panel>
    </div>
    <div className="client-dashboard-grid client-dashboard-grid--lower">
      <Panel title="Recent request history" subtitle="Latest status changes returned by Request-Service" className="client-panel">{recentUpdates.length ? <div className="client-activity-list">{recentUpdates.map((item) => <div className="client-activity" key={item.id}><span className="client-activity__mark client-activity__mark--green" /><div><strong>{item.title}</strong><p>{item.detail}</p></div><small>{item.time}</small></div>)}</div> : <ClientEmptyState title="No request history yet" detail="Status changes will appear here when the backend records them." />}</Panel>
      <Panel title="Payment overview" subtitle="Installation and maintenance have separate terms" action={<Link className="client-panel-link" to="/client/payments">View details <ArrowRight size={14} /></Link>} className="client-panel"><div className="client-payment-summary"><div><small>Outstanding items</small><strong>{duePayments.length}</strong></div><div><small>Open term value</small><strong>{clientMoneyTotals(duePayments)}</strong></div></div><div className="client-payment-note"><CreditCard size={16} /><p>Installation uses its 20% advance and 80% completion terms. Maintenance follows custom terms recorded on its quotation.</p></div><div className="client-inline-links"><Link to="/client/quotations">Review quotations <ArrowUpRight size={13} /></Link><Link to="/client/reports">See technician reports <ArrowUpRight size={13} /></Link></div></Panel>
    </div>
  </div>
}
