import type { ReactNode } from 'react'
import styles from './ui.module.scss'

export function DataSection({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return <section className={styles.dataSection}>{title && <h2>{title}</h2>}{children}</section>
}
