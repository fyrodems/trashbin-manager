import { formatNumber } from '@/utils/formatters'
import styles from './ChartDataTable.module.scss'

type Series = { label: string; data: readonly number[] }
export function ChartDataTable({ title, rowLabel, labels, series, unit }: { title: string; rowLabel: string; labels: readonly string[]; series: readonly Series[]; unit: string }) {
  return <details className={styles.details}>
    <summary>Pokaż dane wykresu</summary>
    <div className={styles.scroll} role="region" aria-label={`Tabela: ${rowLabel}`} tabIndex={0}>
      <table>
        <caption>{title} ({unit})</caption>
        <thead><tr><th scope="col">{rowLabel}</th>{series.map(s => <th key={s.label} scope="col">{s.label}</th>)}</tr></thead>
        <tbody>{labels.map((label, index) => <tr key={label}><th scope="row">{label}</th>{series.map(s => <td key={s.label}>{s.data[index] == null ? '—' : formatNumber(s.data[index], 2)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>
}
