import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import MobileNav from '../components/navigation/MobileNav'
import Sidebar from '../components/navigation/Sidebar'
import Topbar from '../components/navigation/Topbar'
import '../styles/shell.css'

export default function PrivateLayout() {
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen && <button className="sidebar-scrim" type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} />}
      <div className="app-main">
        <Topbar query={query} onQueryChange={setQuery} />
        <main className="main-content"><Outlet context={query} /></main>
      </div>
      <MobileNav onMenu={() => setMenuOpen(true)} />
    </div>
  )
}
