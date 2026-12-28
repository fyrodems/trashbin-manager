import { statusPresentation } from '@/utils/statusPresentation'
import styles from './ui.module.scss'

export function StatusBadge({ status }: { status?: string | number | null }) {
  const { label, tone } = statusPresentation(status)
  return <span className={styles.status} data-status-tone={tone}>{label}</span>
}
