import {
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  FileText,
  CreditCard,
  FileCheck2,
  FileSearch,
  LayoutDashboard,
  ListTodo,
  PackageCheck,
  Users,
  Settings2,
  UsersRound,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export type NavigationItem = {
  label: string
  path: string
  icon: LucideIcon
  group: 'Workspace' | 'Manage' | 'Delivery' | 'Projects' | 'Fieldwork' | 'Profile' | 'My energy' | 'Account'
}

export const adminNavigation: NavigationItem[] = [
  { label: 'Overview', path: '/admin', icon: LayoutDashboard, group: 'Workspace' },
  { label: 'Users', path: '/admin/users', icon: UsersRound, group: 'Workspace' },
  { label: 'Clients', path: '/admin/clients', icon: UserRound, group: 'Workspace' },
  { label: 'Requests', path: '/admin/requests', icon: ClipboardList, group: 'Workspace' },
  { label: 'Projects', path: '/admin/projects', icon: BriefcaseBusiness, group: 'Workspace' },
  { label: 'Quotations', path: '/admin/quotations', icon: BarChart3, group: 'Manage' },
  { label: 'Payments', path: '/admin/payments', icon: CreditCard, group: 'Manage' },
  { label: 'Inventory', path: '/admin/inventory', icon: PackageCheck, group: 'Manage' },
  { label: 'Reports', path: '/admin/reports', icon: BarChart3, group: 'Manage' },
  { label: 'Settings', path: '/admin/settings', icon: Settings2, group: 'Manage' },
]

export const managerNavigation: NavigationItem[] = [
  { label: 'Overview', path: '/manager', icon: LayoutDashboard, group: 'Workspace' },
  { label: 'Assigned requests', path: '/manager/requests', icon: ClipboardList, group: 'Workspace' },
  { label: 'Technical studies', path: '/manager/technical-studies', icon: FileSearch, group: 'Workspace' },
  { label: 'Quotations', path: '/manager/quotations', icon: BarChart3, group: 'Delivery' },
  { label: 'Project planning', path: '/manager/planning', icon: CalendarDays, group: 'Delivery' },
  { label: 'Technician assignments', path: '/manager/assignments', icon: Users, group: 'Delivery' },
  { label: 'Project tracking', path: '/manager/tracking', icon: ListTodo, group: 'Projects' },
  { label: 'Intervention validation', path: '/manager/validation', icon: FileCheck2, group: 'Projects' },
]

export const technicianNavigation: NavigationItem[] = [
  { label: 'Home', path: '/technician', icon: LayoutDashboard, group: 'Fieldwork' },
  { label: 'My missions', path: '/technician/missions', icon: ClipboardList, group: 'Fieldwork' },
  { label: 'Materials', path: '/technician/materials', icon: PackageCheck, group: 'Fieldwork' },
  { label: 'Technical reports', path: '/technician/reports', icon: FileText, group: 'Fieldwork' },
  { label: 'My profile', path: '/technician/profile', icon: UserRound, group: 'Profile' },
]

export const clientNavigation: NavigationItem[] = [
  { label: 'Home', path: '/client', icon: LayoutDashboard, group: 'My energy' },
  { label: 'My requests', path: '/client/requests', icon: ClipboardList, group: 'My energy' },
  { label: 'My projects', path: '/client/projects', icon: BriefcaseBusiness, group: 'My energy' },
  { label: 'Quotations', path: '/client/quotations', icon: FileText, group: 'My energy' },
  { label: 'Payments & invoices', path: '/client/payments', icon: CreditCard, group: 'My energy' },
  { label: 'Technician reports', path: '/client/reports', icon: FileCheck2, group: 'My energy' },
  { label: 'My profile', path: '/client/profile', icon: UserRound, group: 'Account' },
]
