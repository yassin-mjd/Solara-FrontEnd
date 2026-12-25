import { useState, type FormEvent } from 'react'
import { BriefcaseBusiness, LogOut, Mail, MapPin, Phone, Settings2, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Panel from '../components/ui/Panel'
import { ClientEmptyState, ClientPageHeader } from '../components/client/ClientUI'
import { useClientData } from '../contexts/ClientDataContext'
import { useAuth } from '../contexts/useAuth'
import { clientMoneyTotals } from '../utils/clientFormat'
import '../styles/dashboard.css'
import '../styles/client.css'

export default function ClientProfilePage() {
  const { profile, projects, updateProfile } = useClientData()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile)
  const [error, setError] = useState('')
  const [logoutOpen, setLogoutOpen] = useState(false)
  const saveProfile = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!draft.name.trim()) { setError('Enter a name.'); return } try { await updateProfile({ name: draft.name.trim(), phone: draft.phone.trim() }); setEditing(false); setError('') } catch { setError('The profile could not be saved. Please try again.') } }
  const activeProjects = projects.filter((project) => !['Completed', 'Cancelled'].includes(project.status))

  return <div className="client-page dashboard-page"><ClientPageHeader title="My profile" subtitle="Manage your contact details and client portal preferences." icon={UserRound} />
    <section className="client-profile-hero"><span className="client-profile-avatar">{profile.initials}</span><div><span className="client-eyebrow">CLIENT ACCOUNT · {profile.id}</span><h2>{profile.name}</h2><p>Account details returned by Users-Service.</p></div><button className="button button--outline" type="button" onClick={() => { setDraft(profile); setEditing(true) }}>Edit profile</button></section>
    <div className="client-profile-grid"><Panel title="Contact information" subtitle="Details available from your client profile" className="client-panel"><div className="client-profile-contact"><div><span><Mail size={16} /></span><small>Email</small><strong>{profile.email}</strong></div><div><span><Phone size={16} /></span><small>Phone</small><strong>{profile.phone || 'Not provided'}</strong></div><div><span><MapPin size={16} /></span><small>Service address</small><strong>Not provided by the profile API</strong></div></div></Panel>
      <Panel title="Your project summary" subtitle="Projects linked to this client account" className="client-panel"><div className="client-profile-stats"><div><span><BriefcaseBusiness size={15} /></span><strong>{projects.length}</strong><small>Total projects</small></div><div><span><Settings2 size={15} /></span><strong>{activeProjects.length}</strong><small>Active work</small></div><div><span><UserRound size={15} /></span><strong>{clientMoneyTotals(projects.map((project) => ({ amount: project.total, currency: project.currency })))}</strong><small>Portfolio value</small></div></div>{projects.length ? <div className="client-profile-projects">{projects.map((project) => <div key={project.id}><span><strong>{project.title}</strong><small>{project.id} · {project.kind}</small></span><strong>{project.progress}%</strong></div>)}</div> : <ClientEmptyState title="No projects yet" detail="Your approved work will appear here." />}</Panel>
      <Panel title="Portal preferences" subtitle="Saved preference controls are not available in the backend yet" className="client-panel"><ClientEmptyState title="No preferences endpoint" detail="Notification and display preferences cannot be saved to your account yet." /></Panel>
      <section className="client-profile-signout"><span><LogOut size={17} /></span><div><strong>Sign out of your account</strong><p>This clears the saved access token from this browser.</p></div><button className="button button--quiet" type="button" onClick={() => setLogoutOpen(true)}>Sign out</button></section>
    </div>
    {editing && <div className="client-inline-edit"><Panel title="Edit contact information" subtitle="Name and phone number are saved to your user profile." className="client-panel"><form className="client-form" onSubmit={saveProfile}><div className="client-form-grid"><label>Full name<input required maxLength={150} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value, initials: event.target.value.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase() })} /></label><label>Phone number<input type="tel" maxLength={20} value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></label></div>{error && <p className="client-form-error" role="alert">{error}</p>}<div className="client-form-actions"><button className="button button--quiet" type="button" onClick={() => { setEditing(false); setError('') }}>Cancel</button><button className="button button--primary" type="submit">Save profile</button></div></form></Panel></div>}
    {logoutOpen && <ConfirmDialog title="Sign out of your account?" description="Your local access token will be cleared from this browser." confirmLabel="Sign out" onCancel={() => setLogoutOpen(false)} onConfirm={() => { logout(); navigate('/login', { replace: true }) }} />}
  </div>
}
