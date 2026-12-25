import { Outlet } from 'react-router-dom'
import '../styles/public.css'

export default function PublicLayout() {
  return <div className="public-shell"><Outlet /></div>
}
