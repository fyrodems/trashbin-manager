import { formatWasteMass } from '@/utils/formatters'
import { getGarbageLabel } from '@/utils/garbage'
import { type MonthlyWeightsProps, type ActualYearGarbagesWeight, type ActualMonthGarbagesWeight } from '@/components/domains/user/interfaces/userInterfaces'
import { currentMonthNumber, getPolishMonthName, months } from '@/utils/months'
import { circularMapStartingAtIndex } from '@/utils/functions'
import styles from './UserReportYearlyGarbageTable.module.scss'

export const UserReportYearlyGarbageTable: React.FC<MonthlyWeightsProps> = ({ actualYearWeights }) => {
  const orderedMonths = circularMapStartingAtIndex(months, currentMonthNumber + 1, month => month)
  const garbageCategories = ['metaleITworzywa', 'papier', 'szklo', 'bioodpady', 'zmieszane'] as const
  return <section className={styles.tableContainer} role="region" aria-label="Zestawienie miesięczne odpadów" tabIndex={0}>
    <table>
      <caption>Miesięczne masy odpadów (kg)</caption>
      <thead><tr><th scope="col">Frakcja</th>{orderedMonths.map(month => <th key={month} scope="col">{getPolishMonthName(month)}</th>)}</tr></thead>
      <tbody>{garbageCategories.map(category => <tr key={category}><th scope="row">{getGarbageLabel(category)}</th>{orderedMonths.map(month => <td key={month}>{formatWasteMass(actualYearWeights[month as keyof ActualYearGarbagesWeight][category as keyof ActualMonthGarbagesWeight], 'kg')}</td>)}</tr>)}</tbody>
    </table>
  </section>
}
