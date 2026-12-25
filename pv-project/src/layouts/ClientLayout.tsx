import PrivateLayout from './PrivateLayout'
import { ClientDataProvider } from './ClientDataProvider'

export default function ClientLayout() {
  return <ClientDataProvider><PrivateLayout /></ClientDataProvider>
}
