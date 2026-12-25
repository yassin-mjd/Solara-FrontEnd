import { CalendarDays, ClipboardList, ListFilter, PackagePlus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import TechnicianMissionCard from '../components/technician/TechnicianMissionCard'
import { TechnicianEmptyState, TechnicianPageHeader } from '../components/technician/TechnicianUI'
import { localDateKey } from '../utils/technicianDate'
import type { TechnicianMissionStatus, TechnicianPriority } from '../data/technician'
import { useTechnicianData } from '../contexts/TechnicianDataContext'
import '../styles/dashboard.css'
import '../styles/technician.css'

type MissionDateFilter = 'All dates' | 'Today' | 'Upcoming' | 'Past'
type MissionStatusFilter = 'All statuses' | TechnicianMissionStatus
type MissionPriorityFilter = 'All priorities' | TechnicianPriority

export default function TechnicianMissionsPage() {
  const globalQuery = useOutletContext<string>()
  const { missions, profile } = useTechnicianData()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<MissionStatusFilter>('All statuses')
  const [date, setDate] = useState<MissionDateFilter>('All dates')
  const [priority, setPriority] = useState<MissionPriorityFilter>('All priorities')
  const today = localDateKey()
  const assignedMissions = missions
  const filteredMissions = useMemo(() => assignedMissions.filter((mission) => {
    const searchable = `${mission.id} ${mission.projectId} ${mission.client} ${mission.city} ${mission.system} ${mission.type}`.toLowerCase()
    const globalMatches = !globalQuery.trim() || searchable.includes(globalQuery.trim().toLowerCase())
    const localMatches = !search.trim() || searchable.includes(search.trim().toLowerCase())
    const dateMatches = date === 'All dates' || (date === 'Today' && mission.date === today) || (date === 'Upcoming' && mission.date > today) || (date === 'Past' && mission.date < today)
    return globalMatches && localMatches && dateMatches && (status === 'All statuses' || mission.status === status) && (priority === 'All priorities' || mission.priority === priority)
  }).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)), [assignedMissions, date, globalQuery, priority, search, status, today])
  const resetFilters = () => { setSearch(''); setStatus('All statuses'); setDate('All dates'); setPriority('All priorities') }

  return (
    <div className="technician-page tech-section-page">
      <TechnicianPageHeader title="My missions" subtitle="Interventions assigned to your authenticated technician account." icon={ClipboardList} action={<span className="tech-sample-chip">{assignedMissions.length} assigned interventions</span>} />
      <div className="tech-mission-filter-bar">
        <label className="tech-search-field"><Search size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search project, client or location" aria-label="Search my missions" />{search && <button type="button" aria-label="Clear mission search" onClick={() => setSearch('')}><X size={15} /></button>}</label>
        <label className="tech-select-field"><ListFilter size={15} /><select value={status} onChange={(event) => setStatus(event.target.value as MissionStatusFilter)} aria-label="Filter mission status"><option>All statuses</option><option>Assigned</option><option>In progress</option><option>Completed</option><option>Report submitted</option><option>Cancelled</option></select></label>
        <label className="tech-select-field"><CalendarDays size={15} /><select value={date} onChange={(event) => setDate(event.target.value as MissionDateFilter)} aria-label="Filter mission date"><option>All dates</option><option>Today</option><option>Upcoming</option><option>Past</option></select></label>
        <label className="tech-select-field"><span className="tech-filter-dot" /><select value={priority} onChange={(event) => setPriority(event.target.value as MissionPriorityFilter)} aria-label="Filter mission priority"><option>All priorities</option><option>Unspecified</option><option>Urgent</option><option>High</option><option>Normal</option></select></label>
      </div>

      <div className="tech-mission-list-header"><div><strong>{filteredMissions.length} mission{filteredMissions.length === 1 ? '' : 's'}</strong><span>Sorted by scheduled date</span></div><Link to="/technician/materials">Need equipment? Request materials <PackagePlus size={13} /></Link></div>
      {filteredMissions.length ? <div className="tech-mission-card-list">{filteredMissions.map((mission) => <TechnicianMissionCard key={mission.id} mission={mission} />)}</div> : <TechnicianEmptyState title="No missions match these filters" detail="Adjust the date, priority or status filters, or search another client or project." action={<button className="button button--quiet" type="button" onClick={resetFilters}>Reset filters</button>} />}
      <div className="tech-assignment-rule"><span><ClipboardList size={15} /></span><p>The API scopes these intervention records to <strong>{profile.name}</strong>. Project status changes remain with your Project Manager.</p></div>
    </div>
  )
}
