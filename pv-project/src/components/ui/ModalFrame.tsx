import { useId, type ReactNode, type MouseEvent } from 'react'
import { X } from 'lucide-react'

type ModalFrameProps = {
  title: string
  eyebrow?: string
  onClose: () => void
  children: ReactNode
  actions?: ReactNode
  className?: string
}

export default function ModalFrame({ title, eyebrow, onClose, children, actions, className = '' }: ModalFrameProps) {
  const stopPropagation = (event: MouseEvent<HTMLElement>) => event.stopPropagation()
  const titleId = `manager-modal-title-${useId().replaceAll(':', '')}`

  return (
    <div className="manager-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className={`manager-modal ${className}`} role="dialog" aria-modal="true" aria-labelledby={titleId} onMouseDown={stopPropagation}>
        <header className="manager-modal__header">
          <div>{eyebrow && <span className="manager-modal__eyebrow">{eyebrow}</span>}<h2 id={titleId}>{title}</h2></div>
          <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="manager-modal__body">{children}</div>
        {actions && <footer className="manager-modal__actions">{actions}</footer>}
      </section>
    </div>
  )
}
