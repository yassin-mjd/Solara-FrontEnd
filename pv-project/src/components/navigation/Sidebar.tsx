import { ArrowUpRight, SunMedium, X } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { adminNavigation, clientNavigation, managerNavigation, technicianNavigation } from '../../data/navigation'
import BrandMark from './BrandMark'
import { useAuth } from '../../contexts/useAuth'

type SidebarProps = {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { session } = useAuth()
  const { pathname } = useLocation()
  const isManager = pathname.startsWith('/manager')
  const isTechnician = pathname.startsWith('/technician')
  const isClient = pathname.startsWith('/client')
  const roleName = isClient ? 'Client' : isTechnician ? 'Technician' : isManager ? 'Project Manager' : 'Administrator'
  const navigation = isClient ? clientNavigation : isTechnician ? technicianNavigation : isManager ? managerNavigation : adminNavigation
  const groups = [...new Set(navigation.map((item) => item.group))]
  const homePath = isClient ? '/client' : isTechnician ? '/technician' : isManager ? '/manager' : '/admin'
  const impactPath = isClient ? '/client/projects' : isTechnician ? '/technician/missions' : isManager ? '/manager/tracking' : '/admin/reports'
  const accountName = session?.user.name ?? 'Account'
  const accountInitials = accountName.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()

  return (
    <aside className={`app-sidebar ${open ? 'app-sidebar--open' : ''}`} aria-label={`${roleName} navigation`}>
      <div className="sidebar__top">
        <NavLink to={homePath} aria-label={`Solara ${roleName.toLowerCase()} overview`} onClick={onClose}>
          <BrandMark inverse />
        </NavLink>
        <button className="icon-button sidebar__close" type="button" onClick={onClose} aria-label="Close navigation">
          <X size={19} />
        </button>
      </div>

      <div className="sidebar__workspace">
        <span className="workspace-avatar" aria-hidden="true"><SunMedium size={19} strokeWidth={1.7} /></span>
        <span><strong>Solara Energy</strong><small>{isClient ? 'Client portal' : isTechnician ? 'Field operations' : isManager ? 'Project delivery' : 'Operations workspace'}</small></span>
        <span className="workspace-chevron">⌄</span>
      </div>

      <nav className="sidebar__nav">
        {groups.map((group) => (
          <div className="nav-group" key={group}>
            <span className="nav-group__label">{group}</span>
            {navigation.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === homePath}
                  onClick={onClose}
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-impact">
        <span className="sidebar-impact__eyebrow">{isClient ? 'Client workspace' : isTechnician ? 'Field workspace' : isManager ? 'Delivery workspace' : 'Operations'}</span>
        <strong>{isClient ? 'Your projects' : isTechnician ? 'Assigned missions' : isManager ? 'Project delivery' : 'Live workspace'}</strong>
        <p>Open the records connected to your account.</p>
        <NavLink to={impactPath} onClick={onClose}>{isClient ? 'View my projects' : isTechnician ? 'Open missions' : isManager ? 'Track projects' : 'View reports'} <ArrowUpRight size={14} /></NavLink>
      </div>

      <div className="sidebar__footer">
        <div className="user-avatar user-avatar--sidebar">{accountInitials}</div>
        <div className="sidebar__user"><strong>{accountName}</strong><span>{roleName}</span></div>
        <span className="online-dot" aria-label="Online" />
      </div>
    </aside>
  )
}
