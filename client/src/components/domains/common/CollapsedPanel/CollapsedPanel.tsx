import { useEffect, useState } from 'react'
import { Collapse, Divider, Pagination } from 'antd'
import styles from './CollapsedPanel.module.scss'

interface CollapsedPanelProps<T extends object> {
  applicationList?: Array<T | null>
  title?: string
  children: React.ReactNode
  setIndex: ({
    startIndex,
    endIndex,
  }: {
    startIndex: number
    endIndex: number
  }) => void
  statusKey?: keyof T
  filterOption: number
  setFilterOption: React.Dispatch<React.SetStateAction<number>>
  options: Array<{ value: number; label: string }>
  total?: number
  defaultValue?: string
}

const pageSize = 5

export const CollapsedPanel = <T extends object>({
  applicationList,
  title,
  children,
  setIndex,
  statusKey,
  filterOption,
  setFilterOption,
  options,
  total,
  defaultValue,
}: CollapsedPanelProps<T>) => {
  const [currentPage, setCurrentPage] = useState<number>(1)

  const startIndex = (currentPage - 1) * pageSize
  const endIndex = currentPage * pageSize

  const handleSelectChange = (value: number | string) => {
    setFilterOption(Number(value))
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  useEffect(() => {
    if (!setIndex) return

    setIndex({ startIndex, endIndex })
  }, [startIndex, endIndex])

  return (
    <div>
      {title ? <Divider>{title}</Divider> : null}
      <select aria-label={defaultValue ? 'Rodzaj umowy' : 'Filtruj według statusu'} className={styles.filterSelect} value={filterOption} onChange={event => handleSelectChange(event.target.value)}>
        {!options.some(option => option.value === filterOption) && <option value={filterOption}>Filtruj</option>}
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <Collapse accordion ghost={true} expandIconPosition="start">
        {children}
      </Collapse>
      <Pagination
        className={styles.pagination}
        pageSize={pageSize}
        current={currentPage}
        total={
          total ??
          (applicationList ?? []).filter(
            (application) =>
              application != null &&
              (filterOption === 0 ||
                (statusKey !== undefined &&
                  application[statusKey] === filterOption))
          ).length
        }
        onChange={handlePageChange}
      />
    </div>
  )
}
