import { Divider } from 'antd'
import type { ReactNode } from 'react'

export function DataSection({ title, children }: { title: ReactNode; children: ReactNode }) {
  return <div><Divider>{title}</Divider>{children}</div>
}
