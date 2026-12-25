import type { ReactNode } from 'react'

type PanelProps = {
  title: string
  subtitle?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}

export default function Panel({ title, subtitle, action, className = '', children }: PanelProps) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel__header">
        <div>
          <h2 className="panel__title">{title}</h2>
          {subtitle && <p className="panel__subtitle">{subtitle}</p>}
        </div>
        {action && <div className="panel__action">{action}</div>}
      </div>
      {children}
    </section>
  )
}
