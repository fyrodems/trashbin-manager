/* eslint-disable @typescript-eslint/no-unused-expressions */
import { Form } from 'react-final-form'
import { useState } from 'react'
import { App, Button } from 'antd'
import styles from './CompanyGarbageSearchForm.module.scss'
import { FormModal } from '@/components/domains/common/FormModal'
import { CalendarDateInput } from '@/components/domains/common/Inputs/CalendarDateInput'
import { isCalendarRange } from '@/utils/calendarRange'

export const CompanyGarbageSearchForm = ({ setPeriod }: { setPeriod: (period: { dateFrom: string; dateTo: string }) => void }) => {
  const { message } = App.useApp()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const handleSearch = async (values: { dateFrom?: string; dateTo?: string }) => {
    if (!values.dateFrom || !values.dateTo || !isCalendarRange(values.dateFrom, values.dateTo)) {
      await message.error('Błędne dane - uzupełnij poprawnie pola')
      return
    }
    setPeriod({ dateFrom: values.dateFrom, dateTo: values.dateTo })
    setIsModalOpen(false)
  }

  const formNode = (
    <Form onSubmit={handleSearch}>
      {({ handleSubmit }) => (
        <form onSubmit={handleSubmit}>
          <div className={styles.inputsWrapper}>
            <div>
              <CalendarDateInput name="dateFrom" label="Od" />
            </div>
            <div>
              <CalendarDateInput name="dateTo" label="Do" />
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
