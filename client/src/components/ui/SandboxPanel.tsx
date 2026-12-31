import { useEffect, useState } from 'react'
import { Alert,
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Typography,
  Modal, } from 'antd'
import { ActionButton as Button } from '@/components/ui/ActionButton'

type Status = {
  mode: 'sandbox' | 'read-only'
  sandboxAvailable?: boolean
  hasSandboxSession?: boolean
  role?: number | null
  expiresAt?: string
  idleExpiresAt?: string
  capabilities: string[]
}
type Choice = { id: number; label: string }
const commandDocument =
  'mutation SandboxCommand($input: SandboxCommandInput!) { sandboxCommand(input: $input) { id } }'
const forms: Record<string, [string, string[]]> = {
  REQUEST_CARD: ['Złóż wniosek o kartę', ['targetId']],
  CANCEL_CARD: ['Anuluj wniosek o kartę', ['id']],
  REVIEW_CARD: ['Rozpatrz wniosek o kartę', ['id', 'accept']],
  BLOCK_CARD: ['Zablokuj kartę', ['id']],
  REQUEST_NAME: ['Złóż wniosek o zmianę nazwy', ['text']],
  CANCEL_NAME: ['Anuluj wniosek o nazwę', ['id']],
  REVIEW_NAME: ['Rozpatrz zmianę nazwy', ['id', 'accept']],
  REQUEST_SHELTER: ['Złóż wniosek o dostęp do altany', ['id', 'targetId']],
  CANCEL_SHELTER: ['Anuluj wniosek o altanę', ['id']],
  REVIEW_SHELTER: ['Rozpatrz dostęp do altany', ['id', 'accept']],
  REMOVE_SHELTER: ['Usuń dostęp do altany', ['id', 'targetId']],
  ADD_SHELTER: ['Dodaj dostęp do własnej altany', ['id', 'targetId']],
  REQUEST_ADDRESS: [
    'Złóż wniosek o dodanie adresu',
    ['communityId', 'street', 'house'],
  ],
  REQUEST_ADDRESS_EDIT: [
    'Złóż wniosek o zmianę adresu',
    ['id', 'street', 'house'],
  ],
  REQUEST_ADDRESS_DELETE: ['Złóż wniosek o usunięcie adresu', ['id']],
  CANCEL_ADDRESS: ['Anuluj wniosek o adres', ['id']],
  REVIEW_ADDRESS: ['Rozpatrz wniosek o adres', ['id', 'accept']],
  ORDER_CARDS: ['Zamów karty', ['quantity']],
  REVIEW_ORDER: ['Rozpatrz zamówienie kart', ['id', 'accept']],
  LEND_CARD: ['Wypożycz kartę mieszkańcowi', ['id', 'targetId']],
  RETURN_CARD: ['Zwróć kartę', ['id']],
  ADD_OCCUPANT: ['Dodaj mieszkańca spółdzielni', ['targetId']],
  REMOVE_OCCUPANT: ['Usuń mieszkańca spółdzielni', ['targetId']],
  SET_BIN: ['Zmień status pojemnika', ['id', 'accept']],
  ADD_OWNER: ['Dodaj właściciela altany', ['id', 'targetId']],
  EDIT_SHELTER: ['Zmień nazwę altany', ['id', 'text']],
  ADD_DUMPSTER: [
    'Utwórz altanę z pojemnikami',
    ['communityId', 'text', 'street', 'house'],
  ],
  ADD_CONTRACT: ['Dodaj umowę dla altany', ['id', 'from', 'to']],
  ARCHIVE_CONTRACT: ['Archiwizuj umowę', ['id']],
  SET_RATE: ['Ustal stawkę umowy', ['id', 'typeId', 'value']],
  UPDATE_ORG_NAME: ['Zmień nazwę organizacji', ['text']],
  CREATE_RESIDENT: ['Utwórz fikcyjnego mieszkańca', ['communityId', 'text']],
  CREATE_OFFICIAL: ['Utwórz fikcyjnego urzędnika', ['communityId', 'text']],
  BLOCK_OFFICIAL: ['Zablokuj urzędnika', ['id']],
  DIRECT_CARD: ['Wydaj kartę mieszkańcowi', ['id', 'targetId']],
  DIRECT_LINK: ['Przyznaj dostęp do altany mieszkańcowi', ['id', 'targetId']],
  DIRECT_UNLINK: ['Odbierz dostęp do altany mieszkańcowi', ['id', 'targetId']],
  DIRECT_ADDRESS_ADD: [
    'Dodaj adres mieszkańca',
    ['targetId', 'communityId', 'street', 'house'],
  ],
  DIRECT_ADDRESS_EDIT: ['Zmień adres mieszkańca', ['id', 'street', 'house']],
  DIRECT_ADDRESS_RETIRE: ['Wycofaj adres mieszkańca', ['id']],
  ORG_ADDRESS_ADD: [
    'Dodaj adres organizacji',
    ['communityId', 'street', 'house'],
  ],
  ORG_ADDRESS_EDIT: ['Zmień adres organizacji', ['id', 'street', 'house']],
  ORG_ADDRESS_RETIRE: ['Wycofaj adres organizacji', ['id']],
  EDIT_CONTRACT: ['Zmień okres umowy altany', ['id', 'from', 'to']],
  RETIRE_RATE: ['Wycofaj stawkę umowy altany', ['id']],
  EDIT_OFFICIAL: ['Zmień nazwę urzędnika', ['id', 'text']],
  RESTORE_OFFICIAL: ['Przywróć urzędnika', ['id']],
  UPDATE_CONTACT: ['Zmień fikcyjny numer telefonu', ['text']],
  REVIEW_RESIDENT: ['Rozpatrz nowego mieszkańca', ['id', 'accept']],
  EDIT_RESIDENT_NAME: ['Zmień dane mieszkańca', ['id', 'text']],
  BLOCK_RESIDENT: ['Zablokuj mieszkańca', ['id']],
  ADD_RESIDENT_CONTRACT: [
    'Dodaj umowę mieszkańca',
    ['id', 'communityId', 'from', 'to'],
  ],
  EDIT_RESIDENT_CONTRACT: [
    'Zmień okres umowy mieszkańca',
    ['id', 'from', 'to'],
  ],
  ARCHIVE_RESIDENT_CONTRACT: ['Archiwizuj umowę mieszkańca', ['id']],
  SET_RESIDENT_RATE: [
    'Ustal stawkę umowy mieszkańca',
    ['id', 'typeId', 'value'],
  ],
  RETIRE_RESIDENT_RATE: ['Wycofaj stawkę mieszkańca', ['id']],
  RETIRE_OWNER: ['Wycofaj właściciela altany', ['id']],
  RETIRE_SHELTER: ['Wycofaj altanę i powiązania', ['id']],
}
const labels: Record<string, string> = {
  id: 'Rekord',
  targetId: 'Powiązany rekord',
  communityId: 'Gmina',
  quantity: 'Liczba kart (1–20)',
  text: 'Nazwa fikcyjna (np. Demo Nowa)',
  street: 'Ulica fikcyjna (np. Demo Brzozowa)',
  house: 'Numer budynku',
  accept: 'Decyzja',
  typeId: 'Rodzaj odpadu',
  value: 'Stawka',
  from: 'Od (RRRR-MM-DD)',
  to: 'Do (RRRR-MM-DD)',
}
async function post(path: string, body: object) {
  const result = await fetch('/api/demo/' + path, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!result.ok)
    throw new Error(
      'Nie udało się wykonać operacji. Sprawdź dane, uprawnienia lub dostępność sesji.'
    )
  return result.json()
}
export function SandboxPanel({ loggedIn = false }: { loggedIn?: boolean }) {
  const [status, setStatus] = useState<Status | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [success, setSuccess] = useState(''),
    [kind, setKind] = useState(''),
    [choices, setChoices] = useState<Record<string, Choice[]>>({}),
    [choiceBusy, setChoiceBusy] = useState(false),
    [now, setNow] = useState(Date.now())
  const [form] = Form.useForm()
  const refresh = async () => {
    try {
      let r = await fetch('/api/demo/status', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (r.ok) setStatus(await r.json())
      else setStatus(null)
    } catch {
      setStatus(null)
    }
  }
  useEffect(() => {
    void refresh()
  }, [])
  useEffect(() => {
    if (!status?.sandboxAvailable && status?.mode !== 'sandbox') return
    const t = setInterval(() => {
      setNow(Date.now())
      void refresh()
    }, 30000)
    return () => clearInterval(t)
  }, [status?.sandboxAvailable, status?.mode])
  useEffect(() => {
    if (!kind) return
    let cancel = false
    setChoiceBusy(true)
    setChoices({})
    form.resetFields()
    fetch('/api/demo/choices?kind=' + encodeURIComponent(kind), {
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(async (r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then((x) => {
        if (!cancel) setChoices(x)
      })
      .catch(() => {
        if (!cancel) setError('Nie udało się pobrać rekordów.')
      })
      .finally(() => {
        if (!cancel) setChoiceBusy(false)
      })
    return () => {
      cancel = true
    }
  }, [kind, form])
  if (
    !status ||
    (!status.sandboxAvailable &&
      !status.hasSandboxSession &&
      status.mode !== 'sandbox')
  )
    return null
  const active = status.mode === 'sandbox',
    remaining = active
      ? Math.max(
          0,
          Math.floor(
            (Math.min(
              Date.parse(status.expiresAt || ''),
              Date.parse(status.idleExpiresAt || '')
            ) -
              now) /
              60000
          )
        )
      : 0
  const transition = async (action: string) => {
    setBusy(true)
    setError('')
    try {
      await post(action, {})
      window.location.replace('/login')
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
      void refresh()
    }
  }
  const submit = async (values: Record<string, unknown>) => {
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      if (typeof values.accept === 'string')
        values = { ...values, accept: values.accept === 'yes' }
      const result = await post('command', {
        query: commandDocument,
        operationName: 'SandboxCommand',
        variables: { input: { kind, ...values } },
      })
      if (!Number.isInteger(result?.data?.sandboxCommand?.id)) throw new Error('Zapis nie został potwierdzony.')
      setSuccess(
        `Zapisano rekord #${result.data.sandboxCommand.id}. Odśwież panel, aby zobaczyć zmianę.`
      )
      form.resetFields()
      setKind('')
      void refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Card
      data-testid="sandbox-panel"
      size="small"
      title={active ? 'Twoja sesja demonstracyjna' : 'Interaktywne demo'}
      style={{ marginBottom: 16 }}
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <Typography.Text>
          {active
            ? `Fikcyjne dane · pozostało ok. ${remaining} min · zmiana roli nie usuwa zapisów. Zapisuj dane tutaj lub w dostępnych formularzach poszczególnych widoków.`
            : 'Uruchom niezależną sesję, aby testować zapisy. Używaj wyłącznie fikcyjnych danych.'}
        </Typography.Text>
        {error && <Alert type="error" showIcon message={error} />}{' '}
        {success && (
          <Alert
            type="success"
            showIcon
            message={success}
            action={
              <Button onClick={() => window.location.reload()}>Odśwież</Button>
            }
          />
        )}
        <Space wrap>
          {!active ? (
            <>
              <Button
                type="primary"
                loading={busy}
                onClick={() => void transition('start')}
              >
                Uruchom sandbox
              </Button>
              <Button disabled={busy} disabledReason="Trwa wykonywanie operacji." onClick={() => void transition('browse')}>
                Przeglądaj bez zapisu
              </Button>
            </>
          ) : (
            <>
              <Button
                disabled={busy} disabledReason="Trwa wykonywanie operacji."
                onClick={() =>
                  Modal.confirm({
                    title: 'Przywrócić początkowe dane?',
                    content: 'Usunie zmiany tylko w tej sesji.',
                    onOk: () => transition('reset'),
                  })
                }
              >
                Resetuj dane
              </Button>
              <Button
                disabled={busy} disabledReason="Trwa wykonywanie operacji."
                onClick={() =>
                  Modal.confirm({
                    title: 'Zakończyć sandbox?',
                    content: 'Zmiany w tej sesji zostaną usunięte.',
                    onOk: () => transition('release'),
                  })
                }
              >
                Zakończ
              </Button>
            </>
          )}
        </Space>
        {active && loggedIn && status.capabilities.length > 0 && (
          <>
            <Typography.Text strong>Operacje dostępne dla roli</Typography.Text>
            <Select
              virtual={false}
              aria-label="Wybierz operację"
              placeholder="Wybierz operację"
              options={status.capabilities
                .filter((k) => forms[k])
                .map((k) => ({ value: k, label: <span data-testid={`sandbox-option-${k}`}>{forms[k][0]}</span> }))}
              value={kind || undefined}
              onChange={(v) => {
                setError('')
                setKind(v)
              }}
              style={{ width: '100%' }}
            />
            {kind && forms[kind] && (
              <Form form={form} layout="vertical" onFinish={submit}>
                {forms[kind][1].map((f) => (
                  <Form.Item
                    key={f}
                    data-testid={`sandbox-field-${f}`}
                    name={f}
                    label={
                      kind === 'UPDATE_CONTACT' && f === 'text'
                        ? 'Fikcyjny telefon (000 + 6 cyfr)'
                        : labels[f]
                    }
                    rules={[{ required: true }]}
                  >
                    {['id', 'targetId', 'communityId'].includes(f) ? (
                      <Select
                        virtual={false}
                        aria-label={labels[f]}
                        loading={choiceBusy}
                        showSearch
                        optionFilterProp="label"
                        options={(choices[f] || []).map((x) => ({
                          value: x.id,
                          label: `${x.label} (#${x.id})`,
                        }))}
                      />
                    ) : f === 'accept' ? (
                      <Select
                        virtual={false}
                        aria-label={labels[f]}
                        options={
                          kind === 'SET_BIN'
                            ? [
                                { value: 'yes', label: 'Pełny' },
                                { value: 'no', label: 'Pusty' },
                              ]
                            : [
                                { value: 'yes', label: 'Akceptuj' },
                                { value: 'no', label: 'Odrzuć' },
                              ]
                        }
                      />
                    ) : f === 'typeId' ? (
                      <Select
                        virtual={false}
                        aria-label={labels[f]}
                        options={[11, 12, 13, 14, 15].map((v, n) => ({
                          value: v,
                          label: [
                            'Papier',
                            'Bio',
                            'Metale i tworzywa',
                            'Szkło',
                            'Zmieszane',
                          ][n],
                        }))}
                      />
                    ) : ['quantity', 'value'].includes(f) ? (
                      <InputNumber
                        min={f === 'quantity' ? 1 : 0}
                        max={f === 'quantity' ? 20 : 1000}
                      />
                    ) : (
                      <Input maxLength={80} />
                    )}
                  </Form.Item>
                ))}
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={busy}
                  disabled={choiceBusy} disabledReason="Trwa pobieranie dostępnych opcji."
                >
                  Zapisz w sandboxie
                </Button>
              </Form>
            )}
          </>
        )}
      </Space>
    </Card>
  )
}
