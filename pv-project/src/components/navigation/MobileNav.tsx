import { BriefcaseBusiness, CreditCard, FileText, LayoutDashboard, Menu, PackageCheck, PanelsTopLeft, ClipboardList, UserRound } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'

type MobileNavProps = {
  onMenu: () => void
}

export default function MobileNav({ onMenu }: MobileNavProps) {
  const { pathname } = useLocation()
  const isManager = pathname.startsWith('/manager')
  const isTechnician = pathname.startsWith('/technician')
  const isClient = pathname.startsWith('/client')
  const basePath = isManager ? '/manager' : '/admin'
  const requestPath = isManager ? '/manager/requests' : '/admin/requests'
  const projectPath = isManager ? '/manager/tracking' : '/admin/projects'

  if (isClient) {
    return (
      <nav className="mobile-nav mobile-nav--client" aria-label="Client navigation">
        <NavLink to="/client" end className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><LayoutDashboard size={19} /><span>Home</span></NavLink>
        <NavLink to="/client/requests" className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><ClipboardList size={19} /><span>Requests</span></NavLink>
        <NavLink to="/client/projects" className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><BriefcaseBusiness size={19} /><span>Projects</span></NavLink>
        <NavLink to="/client/payments" className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><CreditCard size={19} /><span>Payments</span></NavLink>
        <button className="mobile-nav__item" type="button" onClick={onMenu}><Menu size={19} /><span>More</span></button>
      </nav>
    )
  }

  if (isTechnician) {
    return (
      <nav className="mobile-nav mobile-nav--technician" aria-label="Technician navigation">
        <NavLink to="/technician" end className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><LayoutDashboard size={19} /><span>Home</span></NavLink>
        <NavLink to="/technician/missions" className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><BriefcaseBusiness size={19} /><span>Missions</span></NavLink>
        <NavLink to="/technician/materials" className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><PackageCheck size={19} /><span>Materials</span></NavLink>
        <NavLink to="/technician/reports" className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><FileText size={19} /><span>Reports</span></NavLink>
        <NavLink to="/technician/profile" className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}><UserRound size={19} /><span>Profile</span></NavLink>
      </nav>
    )
  }

  return (
    <nav className="mobile-nav" aria-label="Quick navigation">
      <NavLink to={basePath} end className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}>
        <LayoutDashboard size={19} /><span>Home</span>
      </NavLink>
      <NavLink to={requestPath} className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}>
        <ClipboardList size={19} /><span>{isManager ? 'Assigned' : 'Requests'}</span>
      </NavLink>
      <NavLink to={projectPath} className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}>
        <PanelsTopLeft size={19} /><span>{isManager ? 'Tracking' : 'Projects'}</span>
      </NavLink>
      <button className="mobile-nav__item" type="button" onClick={onMenu}><Menu size={19} /><span>Menu</span></button>
    </nav>
  )
}
