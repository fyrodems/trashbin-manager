import type { ReactNode } from 'react'
import styles from './ui.module.scss'

export function DataSection({ title, children, reserve }: { title?: ReactNode; children: ReactNode; reserve?: 'chart' | 'table' }) {
  return <section className={styles.dataSection} data-reserve={reserve}>{title && <h2>{title}</h2>}{children}</section>
}
