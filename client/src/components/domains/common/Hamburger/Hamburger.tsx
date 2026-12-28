import { MenuOutlined, CloseOutlined } from '@ant-design/icons'
import { forwardRef } from 'react'

export const HamburgerMenu = forwardRef<HTMLButtonElement, {
  open: boolean
  onToggle: () => void
}>(function HamburgerMenu({ open, onToggle }, ref) {
  return (
    <button ref={ref} type="button" aria-expanded={open} aria-controls="app-navigation" onClick={onToggle}>
      {open ? <CloseOutlined aria-hidden /> : <MenuOutlined aria-hidden />} Menu
    </button>
  )
})
