import { useWriteAllowed } from '@/auth/WriteOnly'
import React, { type ReactNode, useState } from 'react'
import { Modal } from 'antd'
import { ActionButton as Button } from '@/components/ui/ActionButton'
import { CloseCircleOutlined } from '@ant-design/icons'

interface ConfirmModalProps {
  popupTitle: string
  popupContent?: string
  closeIcon?: ReactNode
  buttonContent: string | ReactNode
  confirmFunction: () => void
  isDisabled?: boolean
  disabledReason?: string
  buttonType?: 'link' | 'text' | 'default' | 'primary' | 'dashed' | undefined
  isDanger?: boolean
  isOfficialDeleteAddress?: boolean
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  popupTitle,
  popupContent,
  buttonContent,
  confirmFunction,
  buttonType,
  isDanger,
  isDisabled,
  disabledReason,
  isOfficialDeleteAddress = false,
}) => {
  const canWrite = useWriteAllowed()
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  return (
    <>
      {isOfficialDeleteAddress ? (
        <Button
          type={buttonType}
          disabled={isDisabled || !canWrite}
          disabledReason={isDisabled ? disabledReason : undefined}
          danger={isDanger}
          onClick={() => {
            setIsModalOpen(true)
          }}
          children={
            <>
              <CloseCircleOutlined /> {buttonContent}
            </>
          }
        />
      ) : (
        <Button
          type={buttonType}
          disabled={isDisabled || !canWrite}
          disabledReason={isDisabled ? disabledReason : undefined}
          danger={isDanger}
          onClick={() => {
            setIsModalOpen(true)
          }}
          children={buttonContent}
        />
      )}
      <Modal
        title={popupTitle}
        open={isModalOpen && canWrite}
        closeIcon={false}
        onCancel={() => {
          setIsModalOpen(false)
        }}
        centered
        footer={
          <>
            <Button
              children={'Nie'}
              onClick={() => {
                setIsModalOpen(false)
              }}
            />
            <Button
              danger={isDanger}
              type="primary"
              children={'Tak'}
              onClick={() => {
                setIsModalOpen(false)
                if (canWrite) confirmFunction()
              }}
            />
          </>
        }
      >
        {popupContent}
      </Modal>
    </>
  )
}
