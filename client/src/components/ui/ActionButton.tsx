import { Button, Tooltip, type ButtonProps } from 'antd'
import { useSandboxStatus } from '@/auth/sandboxClient'
import { useId } from 'react'

type Props = ButtonProps & { disabledReason?: string }

/** Disabled native buttons cannot receive focus or touch events. Give the
 * surrounding explanation a focusable target, without enabling the action. */
export function ActionButton({ disabledReason, disabled, ...props }: Props) {
  const sandbox = useSandboxStatus()
  const id = useId()
  const reason = disabledReason ?? (sandbox
    ? 'Ta operacja nie jest dostępna w sandboxie dla tej roli.'
    : 'Tryb przeglądania: operacja wymaga uprawnień do zapisu. W demo można wykonać tylko operacje udostępnione w sandboxie.')
  if (!disabled) return <Button {...props} />
  return (
    <Tooltip title={reason} trigger={['hover', 'focus', 'click']}>
      <span className="disabled-action" tabIndex={0} role="group" aria-describedby={id}>
        <Button {...props} disabled aria-describedby={id} style={{ ...props.style, pointerEvents: 'none' }} />
        <span id={id} className="disabled-action-description">{reason}</span>
      </span>
    </Tooltip>
  )
}
