import PrivateLayout from './PrivateLayout'
import { TechnicianDataProvider } from './TechnicianDataProvider'

export default function TechnicianLayout() {
  return <TechnicianDataProvider><PrivateLayout /></TechnicianDataProvider>
}
