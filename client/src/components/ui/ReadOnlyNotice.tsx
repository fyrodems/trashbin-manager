import { useSandboxStatus } from '@/auth/sandboxClient'
import styles from './ui.module.scss'

export function ReadOnlyNotice() {
  const sandbox=useSandboxStatus()
  return <div className={styles.notice}>{sandbox?'Demo · fikcyjne dane · zapis w sandboxie':'Demo · fikcyjne dane · tylko odczyt'}</div>
}
