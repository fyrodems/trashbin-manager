import { MehOutlined } from '@ant-design/icons'
import styles from './ui.module.scss'

export function CompactEmptyState({ title = 'Brak danych' }: { title?: string }) {
  return <div className={styles.compactEmpty}><MehOutlined /><div>{title}</div></div>
}
