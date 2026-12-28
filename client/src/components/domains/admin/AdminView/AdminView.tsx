import { DataSection } from '@/components/ui/DataSection'
import { AdminOfficialsList } from '../officials/AdminOfficialsList/AdminOfficialsList'
import { AdminDumpstersList } from '../dumpsters/AdminDumpstersList/AdminDumpstersList'
import { AdminCardsOrders } from '../AdminCardsOrders/AdminCardsOrders'

export const AdminView: React.FC = () => {
  return (
    <>
      <DataSection title="Wnioski o pakiety kart">
        <AdminCardsOrders />
      </DataSection>
      <DataSection title="Altany i właściciele">
        <AdminDumpstersList />
      </DataSection>
      <DataSection title="Konta i urzędnicy">
        <AdminOfficialsList />
      </DataSection>
    </>
  )
}
