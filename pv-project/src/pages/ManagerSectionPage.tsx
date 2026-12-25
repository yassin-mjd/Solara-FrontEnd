import { CalendarDays, ClipboardList, FileCheck2, FilePlus2, FileSearch, ListTodo, UsersRound } from 'lucide-react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import ManagerLiveSection from '../components/projectManager/ManagerLiveSection'
import '../styles/dashboard.css'
import '../styles/projectManager.css'

const sections: Record<string, { title: string; description: string; icon: typeof ClipboardList }> = {
  requests: { title: 'Assigned requests', description: 'Review and assign live client requests.', icon: ClipboardList },
  'technical-studies': { title: 'Technical studies', description: 'Record technical study and site visit details.', icon: FileSearch },
  quotations: { title: 'Quotations', description: 'Create and track actual quotation records.', icon: FilePlus2 },
  planning: { title: 'Project planning', description: 'Review live project milestones and tasks.', icon: CalendarDays },
  assignments: { title: 'Technician assignments', description: 'Assign project tasks using technician IDs accepted by the backend.', icon: UsersRound },
  tracking: { title: 'Project tracking', description: 'Track project statuses, tasks and milestones.', icon: ListTodo },
  validation: { title: 'Intervention validation', description: 'Validate technician reports or request corrections.', icon: FileCheck2 },
}

export default function ManagerSectionPage() {
  const { section = '' } = useParams()
  const query = useOutletContext<string>()
  const item = sections[section]
  if (!item) return <div className="dashboard-page manager-section-page"><section className="manager-workspace-panel manager-route-empty"><h1>Page not found</h1><p>This project manager page is not available.</p><Link className="button button--primary" to="/manager">Return to overview</Link></section></div>
  return <div className="dashboard-page manager-section-page"><ManagerLiveSection section={section} query={query} title={item.title} description={item.description} icon={item.icon} /></div>
}
