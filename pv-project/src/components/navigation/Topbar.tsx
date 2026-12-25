import { Bell, CalendarDays, ChevronDown, ClipboardList, Command, LogOut, Search, Settings, UserRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/useAuth'

type TopbarProps = {
  query: string
  onQueryChange: (value: string) => void
}

export default function Topbar({ query, onQueryChange }: TopbarProps) {
  const navigate = useNavigate()
  const { session, logout } = useAuth()
  const { pathname } = useLocation()
  const isManager = pathname.startsWith('/manager')
  const isTechnician = pathname.startsWith('/technician')
  const isClient = pathname.startsWith('/client')
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const profileName = session?.user.name ?? 'Account'
  const profileInitials = profileName.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()
  const profileEmail = session?.user.email ?? ''
  const roleLabel = isClient ? 'Client' : isTechnician ? 'Technician' : isManager ? 'Project Manager' : 'Administrator'

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') {
        setNotificationOpen(false)
        setProfileOpen(false)
        searchRef.current?.blur()
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const navigateFromProfile = (path: string) => {
    navigate(path)
    setProfileOpen(false)
  }

  return (
    <header className="topbar">
      <div className="topbar__search-wrap">
        <Search className="topbar__search-icon" size={18} />
        <input
          ref={searchRef}
          className="topbar__search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search workspace records"
          aria-label="Search dashboard records"
        />
        {query ? <button type="button" className="search-clear" onClick={() => onQueryChange('')} aria-label="Clear search"><X size={15} /></button> : <span className="search-shortcut"><Command size={12} /> K</span>}
      </div>

      <div className="topbar__actions">
        <div className="popover-anchor">
          <button
            className={`icon-button notification-button ${notificationOpen ? 'is-open' : ''}`}
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationOpen}
            onClick={() => { setNotificationOpen((open) => !open); setProfileOpen(false) }}
          >
            <Bell size={19} strokeWidth={1.8} />
          </button>
          {notificationOpen && (
            <div className="popover notification-popover">
              <div className="popover__header"><div><strong>Notifications</strong><span>Live notifications are not exposed by the API.</span></div></div>
              <div className="notification-item"><div><strong>No notification feed available</strong><p>This workspace will show updates when the backend adds a notification endpoint.</p></div></div>
            </div>
          )}
        </div>

        <span className="topbar__divider" />
        <div className="popover-anchor profile-anchor">
          <button className="profile-trigger" type="button" onClick={() => { setProfileOpen((open) => !open); setNotificationOpen(false) }} aria-expanded={profileOpen}>
            <span className="user-avatar">{profileInitials}</span>
            <span className="profile-trigger__copy"><strong>{profileName}</strong><small>{roleLabel}</small></span>
            <ChevronDown size={15} className="profile-trigger__chevron" />
          </button>
          {profileOpen && (
            <div className="popover profile-popover">
              <div className="profile-card"><span className="user-avatar">{profileInitials}</span><div><strong>{profileName}</strong><small>{profileEmail}</small></div></div>
              {isClient ? <>
                <button type="button" className="popover-action" onClick={() => navigateFromProfile('/client/profile')}><UserRound size={16} /> Client profile</button>
                <button type="button" className="popover-action" onClick={() => navigateFromProfile('/client/requests')}><ClipboardList size={16} /> My requests</button>
              </> : isTechnician ? <>
                <button type="button" className="popover-action" onClick={() => navigateFromProfile('/technician/profile')}><UserRound size={16} /> Technician profile</button>
                <button type="button" className="popover-action" onClick={() => navigateFromProfile('/technician/missions')}><ClipboardList size={16} /> My missions</button>
              </> : isManager ? <>
                <button type="button" className="popover-action" onClick={() => navigateFromProfile('/manager/requests')}><ClipboardList size={16} /> Assigned requests</button>
                <button type="button" className="popover-action" onClick={() => navigateFromProfile('/manager/planning')}><CalendarDays size={16} /> Project planning</button>
              </> : <>
                <button type="button" className="popover-action" onClick={() => navigateFromProfile('/admin/settings')}><UserRound size={16} /> Account profile</button>
                <button type="button" className="popover-action" onClick={() => navigateFromProfile('/admin/settings')}><Settings size={16} /> Workspace settings</button>
              </>}
              <button type="button" className="popover-action" onClick={() => { logout(); setProfileOpen(false); navigate('/login', { replace: true }) }}><LogOut size={16} /> Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
