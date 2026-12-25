import PrivateLayout from './PrivateLayout'
import { ManagerDataProvider } from './ManagerDataProvider'

export default function ManagerLayout() {
  return <ManagerDataProvider><PrivateLayout /></ManagerDataProvider>
}
