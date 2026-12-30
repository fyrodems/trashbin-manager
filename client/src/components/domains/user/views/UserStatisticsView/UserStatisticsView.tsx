import { Tabs } from 'antd'
import { YearlyStatistics } from '../../statistics/YearlyStatistics/YearlyStatistics'
import { PeriodStatistics } from '../../statistics/PeriodStatistics/PeriodStatistics'
import styles from './UserStatisticsView.module.scss'

export const UserStatisticsView: React.FC = () => {
  return (
    <Tabs
      className={styles.tabs}
      defaultActiveKey="1"
      items={[
        {
          key: '1',
          label: <><span className={styles.tabLabel}>Statystyki roczne</span><span className={styles.shortLabel} aria-hidden="true">Rocznie</span></>,
          children: <YearlyStatistics />,
        },
        {
          key: '2',
          label: <><span className={styles.tabLabel}>Statystyki z wybranego zakresu</span><span className={styles.shortLabel} aria-hidden="true">Zakres dat</span></>,
          children: (
            <>
              <div className={styles.chartWrapper}>
                <PeriodStatistics />
              </div>
            </>
          ),
        },
      ]}
    />
  )
}
