import { useState } from 'react'
import { Alert, App, Button, InputNumber, Modal, Select } from 'antd'
import {
  sandboxChoices,
  sandboxCommand,
  useSandboxCapability,
} from '@/auth/sandboxClient'

type Props = {
  kind: string
  label: string
  title: string
  fields?: Record<string, unknown>
  field?: 'quantity' | 'targetId'
  after?: () => unknown
  danger?: boolean
  primary?: boolean
  fieldLabel?: string
  exclude?: number[]
}
/** An explicitly reviewed action, not an override of the legacy read-only guard. */
export function SandboxInlineAction({
  kind,
  label,
  title,
  fields = {},
  field,
  after,
  danger,
  primary,
  fieldLabel = 'Wybierz altanę',
  exclude = [],
}: Props) {
  const enabled = useSandboxCapability(kind)
  const { message } = App.useApp()
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(''),
    [value, setValue] = useState<number | undefined>(),
    [options, setOptions] = useState<Array<{ value: number; label: string }>>(
      []
    )
  if (!enabled) return null
  const begin = async () => {
    setOpen(true)
    setError('')
    setValue(undefined)
    if (field === 'targetId') {
      setOptions([])
      setLoading(true)
      try {
        setOptions(
          (await sandboxChoices(kind, field)).filter(
            (x) => !exclude.includes(x.value)
          )
        )
      } catch (e) {
        setError((e as Error).message)
      } finally {
        setLoading(false)
      }
    }
  }
  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      await sandboxCommand(kind, {
        ...fields,
        ...(field ? { [field]: value } : {}),
      })
      setOpen(false)
      void message.success('Zapisano zmianę w sandboxie')
      if (after) {
        try {
          await after()
        } catch {
          window.location.reload()
        }
      } else window.location.reload()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Button
        danger={danger}
        type={primary ? 'primary' : 'default'}
        onClick={() => void begin()}
      >
        {label}
      </Button>
      <Modal
        title={title}
        open={open}
        onCancel={() => {
          if (!busy) setOpen(false)
        }}
        onOk={() => void submit()}
        okText={field ? 'Zapisz' : 'Potwierdź'}
        cancelText="Anuluj"
        confirmLoading={busy}
        okButtonProps={{
          disabled: loading || (!!field && value === undefined),
        }}
      >
        {error && <Alert type="error" showIcon message={error} />}
        {loading ? <p role="status">Trwa pobieranie dostępnych opcji.</p> : field && value === undefined ? <p>Wybierz lub uzupełnij pole, aby można było zapisać.</p> : null}
        {field === 'targetId' && (
          <Select
            virtual={false}
            aria-label={fieldLabel}
            style={{ width: '100%' }}
            loading={loading}
            showSearch
            optionFilterProp="label"
            options={options}
            value={value}
            onChange={setValue}
          />
        )}
        {field === 'quantity' && (
          <InputNumber
            aria-label="Liczba kart"
            min={1}
            max={20}
            precision={0}
            value={value}
            onChange={(n) => setValue(n ?? undefined)}
          />
        )}
        {!field && <p>Zmiana dotyczy tylko danych w bieżącym sandboxie.</p>}
      </Modal>
    </>
  )
}

/** Keep the former controls disabled in browse, and swap only the explicitly reviewed action pair in an active lease. */
export function SandboxReviewPair({
  kind,
  id,
  after,
  children,
}: {
  kind: string
  id: number
  after: () => unknown
  children: React.ReactNode
}) {
  const enabled = useSandboxCapability(kind)
  return enabled ? (
    <>
      <SandboxInlineAction
        kind={kind}
        label="Zatwierdź"
        title="Zatwierdzić wniosek?"
        fields={{ id, accept: true }}
        after={after}
        primary
      />
      <SandboxInlineAction
        kind={kind}
        label="Odrzuć"
        title="Odrzucić wniosek?"
        fields={{ id, accept: false }}
        after={after}
      />
    </>
  ) : (
    <>{children}</>
  )
}
