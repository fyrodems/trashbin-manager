import type { ReactNode } from 'react'

export function PageHeader({ title, children, className }: { title: string; children?: ReactNode; className?: string }) {
  return <div className={className}><div>{title}</div>{children}</div>
}
