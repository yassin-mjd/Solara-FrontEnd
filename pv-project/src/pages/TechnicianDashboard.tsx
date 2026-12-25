import { Activity, AlertTriangle, CheckCheck, ClipboardList, PackageCheck, Sun, Wrench } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { TechnicianQuickActionsPanel, TechnicianRecentActivityPanel, TechnicianSchedulePanel, TechnicianUpcomingPanel, TechnicianUrgentPanel } from '../components/technician/TechnicianHomePanels'
import { TechnicianKpiCard } from '../components/technician/TechnicianUI'
import { useTechnicianData } from '../contexts/TechnicianDataContext'
import { localDateKey } from '../utils/technicianDate'
import '../styles/dashboard.css'
import '../styles/technician.css'

export default function TechnicianDashboard() {
  const query = useOutletContext<string>()
  const { profile, missions, materials } = useTechnicianData()
  const today = localDateKey()
  const todayCount = missions.filter((mission) => mission.date === today).length
  const pendingCount = missions.filter((mission) => mission.status === 'Assigned' || mission.status === 'Acknowledged').length
  const inProgressCount = missions.filter((mission) => mission.status === 'In progress').length
  const completedCount = missions.filter((mission) => mission.status === 'Completed' || mission.status === 'Report submitted').length
  const pendingMaterials = materials.filter((request) => request.status === 'Pending').length
  const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

  return (
    <div className="technician-page technician-home">
      <div className="tech-home-welcome"><div><h1>Field operations</h1><p>Assigned work and site schedule for {profile.name}.</p></div><div className="tech-home-date"><CalendarIcon />{dateLabel}</div></div>
      {query.trim() && <div className="tech-search-context"><Activity size={15} /><span>Searching your field records for <strong>“{query.trim()}”</strong></span><Link to="/technician/missions">View missions <ClipboardList size={14} /></Link></div>}

      <section className="tech-kpi-grid" aria-label="Technician work summary">
        <TechnicianKpiCard label="Today's interventions" value={todayCount} detail="scheduled across your route" icon={Sun} tone="gold" to="/technician/missions" />
        <TechnicianKpiCard label="Pending interventions" value={pendingCount} detail="not yet in progress" icon={ClipboardList} tone="blue" to="/technician/missions" />
        <TechnicianKpiCard label="In progress" value={inProgressCount} detail="work underway" icon={Wrench} tone="green" to="/technician/missions" />
        <TechnicianKpiCard label="Completed interventions" value={completedCount} detail="awaiting or through review" icon={CheckCheck} tone="forest" to="/technician/reports" />
        <TechnicianKpiCard label="Material requests" value={pendingMaterials} detail="awaiting manager approval" icon={PackageCheck} tone="rose" to="/technician/materials" />
      </section>

      <section className="tech-content-grid tech-content-grid--primary">
        <TechnicianSchedulePanel missions={missions} today={today} />
        <TechnicianUrgentPanel missions={missions} />
      </section>
      <section className="tech-content-grid tech-content-grid--secondary">
        <TechnicianUpcomingPanel missions={missions} today={today} />
        <TechnicianQuickActionsPanel />
      </section>
      <TechnicianRecentActivityPanel missions={missions} />
      <div className="tech-home-note"><AlertTriangle size={14} /><span>Technicians report intervention completion; only the Project Manager can validate and close project work.</span></div>
      <footer className="tech-footer"><span>Live intervention records · project data from API</span><Link to="/technician/profile">Technician profile <ClipboardList size={13} /></Link></footer>
    </div>
  )
}

function CalendarIcon() {
  return <span className="tech-calendar-icon" aria-hidden="true"><span /></span>
}
