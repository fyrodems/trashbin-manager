import styles from './ui.module.scss'

export function PageHeader({ title }: { title: string }) {
  return <h1 className={styles.pageTitle}>{title}</h1>
}
