import { useMemo, useState, type FormEvent } from 'react'
import { ArrowUpRight, BriefcaseBusiness, CalendarCheck2, LogOut, Mail, Pencil, Phone, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { TechnicianEmptyState, TechnicianPageHeader } from '../components/technician/TechnicianUI'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Panel from '../components/ui/Panel'
import StatusBadge from '../components/ui/StatusBadge'
import { useTechnicianData } from '../contexts/TechnicianDataContext'
import { useAuth } from '../contexts/useAuth'
import '../styles/dashboard.css'
import '../styles/technician.css'

export default function TechnicianProfilePage() {
  const { missions, profile, updateProfile } = useTechnicianData()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [showLogout, setShowLogout] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ name: profile.name, phone: profile.phone })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const projects = useMemo(() => Array.from(new Map(missions.map((mission) => [mission.projectId, mission])).values()), [missions])
  const activeCount = missions.filter((mission) => mission.status === 'In progress').length
  const completeCount = missions.filter((mission) => mission.status === 'Completed' || mission.status === 'Report submitted').length
  const save = async (event: FormEvent) => { event.preventDefault(); if (!draft.name.trim()) { setError('Enter a name.'); return } setSaving(true); try { await updateProfile({ name: draft.name.trim(), phone: draft.phone.trim() }); setEditing(false); setError('') } catch { setError('Profile changes could not be saved to Users-Service.') } finally { setSaving(false) } }
  return <div className="technician-page tech-section-page">
    <TechnicianPageHeader title="My profile" subtitle="Account information and assigned work returned by the live services." icon={UserRound} action={<button className="button button--outline" type="button" onClick={() => { setDraft({ name: profile.name, phone: profile.phone }); setEditing(true) }}><Pencil size={14} /> Edit profile</button>} />
    <section className="tech-profile-hero"><span className="tech-profile-avatar">{profile.initials}</span><div><span className="tech-profile-eyebrow">Authenticated technician account · #{profile.id}</span><h2>{profile.name}</h2><p>Technician role from the current authenticated session</p></div><StatusBadge status="Active account" /></section>
    <div className="tech-profile-grid">
      <Panel title="Contact information" subtitle="Values returned by the authentication profile API" className="tech-panel tech-contact-panel">
        <div className="tech-profile-contact-list"><a href={`mailto:${profile.email}`}><span><Mail size={16} /></span><div><small>Email</small><strong>{profile.email}</strong></div><ArrowUpRight size={14} /></a><div><span><Phone size={16} /></span><div><small>Phone</small><strong>{profile.phone || 'Not provided by profile API'}</strong></div></div></div>
        <p className="tech-form-note">Region, employee number, certifications, and technician preferences are not provided by the current API.</p>
      </Panel>
      <Panel title="Assigned project summary" subtitle="Projects represented by your assigned interventions" className="tech-panel tech-profile-projects-panel" action={<Link className="tech-panel-action" to="/technician/missions">All interventions <ArrowUpRight size={14} /></Link>}>
        <div className="tech-profile-stat-row"><div><span><BriefcaseBusiness size={15} /></span><strong>{projects.length}</strong><small>Assigned projects</small></div><div><span><CalendarCheck2 size={15} /></span><strong>{activeCount}</strong><small>In progress</small></div><div><span><CalendarCheck2 size={15} /></span><strong>{completeCount}</strong><small>Submitted or complete</small></div></div>
        {projects.length ? <div className="tech-profile-project-list">{projects.slice(0, 5).map((mission) => <Link to={`/technician/missions/${mission.id}`} key={mission.projectId}><span className="tech-project-token">{mission.type === 'Installation' ? 'IN' : 'MT'}</span><span><strong>{mission.client}</strong><small>{mission.projectId} · {mission.type}</small></span><StatusBadge status={mission.status} /><ArrowUpRight size={14} /></Link>)}</div> : <TechnicianEmptyState title="No assigned projects" detail="Projects linked to your assigned interventions appear here." />}
      </Panel>
      <Panel title="Profile settings" subtitle="Service-backed account preferences" className="tech-panel tech-preferences-panel"><p>Notification preferences are not available from the current backend API.</p></Panel>
      <section className="tech-profile-account-card"><span><LogOut size={17} /></span><div><strong>Sign out of your account</strong><p>This clears the saved access token from this browser.</p></div><button className="button button--quiet" type="button" onClick={() => setShowLogout(true)}>Sign out <ArrowUpRight size={14} /></button></section>
    </div>
    {editing && <div className="client-inline-edit"><Panel title="Edit profile" subtitle="Name and phone number are saved to your Users-Service account." className="tech-panel"><form className="tech-request-form" onSubmit={(event) => { void save(event) }}><label className="tech-form-field"><span>Name</span><input required maxLength={150} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label><label className="tech-form-field"><span>Phone</span><input type="tel" maxLength={30} value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></label>{error && <p className="tech-form-error" role="alert">{error}</p>}<div className="tech-report-form-actions"><button className="button button--quiet" type="button" onClick={() => { setEditing(false); setError('') }}>Cancel</button><button className="button button--primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button></div></form></Panel></div>}
    {showLogout && <ConfirmDialog title="Sign out of your account?" description="Your local access token will be cleared from this browser." confirmLabel="Sign out" onCancel={() => setShowLogout(false)} onConfirm={() => { logout(); navigate('/login', { replace: true }) }} />}
  </div>
}
