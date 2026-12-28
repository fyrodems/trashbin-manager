/* eslint-disable @typescript-eslint/no-unused-expressions */
import { Form } from 'react-final-form'
import { useState } from 'react'
import { App, Button } from 'antd'
import styles from './CompanyGarbageSearchForm.module.scss'
import { FormModal } from '@/components/domains/common/FormModal'
import { DateInput } from '@/components/domains/common/Inputs/DateInput'

export const CompanyGarbageSearchForm = ({ setPeriod }: { setPeriod: (period: { dateFrom: string; dateTo: string }) => void }) => {
  const { message } = App.useApp()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const handleSearch = async (values: { dateFrom?: string; dateTo?: string }) => {
    const from = new Date(values.dateFrom ?? '')
    const to = new Date(values.dateTo ?? '')
    if (!Number.isFinite(+from) || !Number.isFinite(+to) || from > to) {
      await message.error('Błędne dane - uzupełnij poprawnie pola')
      return
    }
    setPeriod({ dateFrom: from.toISOString(), dateTo: to.toISOString() })
    setIsModalOpen(false)
  }

  const formNode = (
    <Form onSubmit={handleSearch}>
      {({ handleSubmit }) => (
        <form onSubmit={handleSubmit}>
          <div className={styles.inputsWrapper}>
            <div>
              <div className={styles.dateInputLabel}>Od</div>
              <DateInput name={'dateFrom'} placeholder={'Od'} />
            </div>
            <div>
              <div className={styles.dateInputLabel}>Do</div>
              <DateInput name={'dateTo'} placeholder={'Do'} />
            </div>
          </div>
          <div className={styles.actionWraper}>
            <Button
              onClick={() => {
                setIsModalOpen(false)
              }}
            >
              Anuluj
            </Button>
            <Button htmlType="submit" type="primary">
              Dodaj
            </Button>
          </div>
        </form>
      )}
    </Form>
  )

  return (
    <>
      <FormModal readOnlyAction
        popupTitle={'Wybierz zakres do przedstawienia na wykresie'}
        formNode={formNode}
        buttonContent="Wybierz zakres"
        buttonType="primary"
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
      />
    </>
  )
}
