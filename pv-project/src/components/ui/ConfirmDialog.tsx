import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import ModalFrame from './ModalFrame'

type ConfirmDialogProps = {
  title: string
  description: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
  tone?: 'normal' | 'danger'
}

export default function ConfirmDialog({ title, description, confirmLabel, onCancel, onConfirm, tone = 'normal' }: ConfirmDialogProps) {
  return (
    <ModalFrame
      title={title}
      eyebrow="Confirm action"
      onClose={onCancel}
      className="manager-confirm-modal"
      actions={<><button className="button button--quiet" type="button" onClick={onCancel}>Cancel</button><button className={`button ${tone === 'danger' ? 'button--danger' : 'button--primary'}`} type="button" onClick={onConfirm}>{confirmLabel}</button></>}
    >
      <div className={`confirm-symbol ${tone === 'danger' ? 'confirm-symbol--danger' : ''}`}>{tone === 'danger' ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}</div>
      <p className="confirm-copy">{description}</p>
    </ModalFrame>
  )
}
