import { DataSection } from '@/components/ui/DataSection'
import { AdminOfficialsList } from '../officials/AdminOfficialsList/AdminOfficialsList'
import { AdminDumpstersList } from '../dumpsters/AdminDumpstersList/AdminDumpstersList'
import { AdminCardsOrders } from '../AdminCardsOrders/AdminCardsOrders'
import styles from './AdminView.module.scss'

export const AdminView: React.FC = () => {
  return (
    <main className={styles.adminView}>
      <DataSection title="Wszyscy super urzędnicy">
        <AdminOfficialsList />
      </DataSection>
      <DataSection title="Wnioski o pakiety kart">
        <AdminCardsOrders />
      </DataSection>
      <DataSection title="Wszystkie śmietniki">
        <AdminDumpstersList />
      </DataSection>
    </main>
  )
}
