import { ArrowUpRight, ImagePlus, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import type { PhotoAttachment, TechnicianPriority } from '../../data/technician'

type TechnicianPageHeaderProps = {
  title: string
  subtitle: string
  icon: LucideIcon
  action?: ReactNode
  backLabel?: string
  backTo?: string
}

export function TechnicianPageHeader({ title, subtitle, icon: Icon, action, backLabel = 'Home', backTo = '/technician' }: TechnicianPageHeaderProps) {
  return (
    <>
      <div className="tech-breadcrumb"><Link to={backTo}>{backLabel}</Link><span>/</span><strong>{title}</strong></div>
      <div className="tech-page-heading"><div><span className="tech-heading-icon"><Icon size={19} /></span><h1>{title}</h1><p>{subtitle}</p></div>{action && <div className="tech-heading-action">{action}</div>}</div>
    </>
  )
}

export function TechnicianKpiCard({ label, value, detail, icon: Icon, tone, to }: { label: string; value: string | number; detail: string; icon: LucideIcon; tone: 'green' | 'gold' | 'blue' | 'rose' | 'forest'; to?: string }) {
  const content = <><span className={`tech-kpi-icon tech-kpi-icon--${tone}`}><Icon size={17} /></span><span className="tech-kpi-copy"><small>{label}</small><strong>{value}</strong><span>{detail}</span></span>{to && <ArrowUpRight className="tech-kpi-arrow" size={15} />}</>
  return to ? <Link className="tech-kpi-card" to={to}>{content}</Link> : <article className="tech-kpi-card">{content}</article>
}

export function TechnicianPriorityBadge({ priority }: { priority: TechnicianPriority }) {
  return <span className={`tech-priority-badge tech-priority-badge--${priority.toLowerCase()}`}><i />{priority}</span>
}

export function TechnicianEmptyState({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="tech-empty-state"><span><ImagePlus size={20} /></span><strong>{title}</strong><p>{detail}</p>{action}</div>
}

export function PhotoPicker({ photos, onFiles, onRemove, label = 'Site photos' }: { photos: PhotoAttachment[]; onFiles: (files: File[]) => void; onRemove?: (photoId: string) => void; label?: string }) {
  const [error, setError] = useState('')
  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return
    const fileList = Array.from(files)
    const invalidType = fileList.some((file) => !file.type.startsWith('image/'))
    const oversized = fileList.some((file) => file.size > 10 * 1024 * 1024)
    if (invalidType) { setError('Choose image files only.'); return }
    if (oversized) { setError('Each photo must be 10 MB or smaller.'); return }
    if (photos.length + fileList.length > 6) { setError('You can attach up to 6 photos to this record.'); return }
    setError('')
    onFiles(fileList)
  }

  return (
    <section className="tech-photo-picker" aria-label={label}>
      <div className="tech-photo-picker__head"><div><strong>{label}</strong><span>JPG, PNG or WebP · up to 10 MB each</span></div><label className="tech-photo-upload"><ImagePlus size={16} /><span>Add photos</span><input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" multiple aria-label="Add photos from camera or gallery" onChange={(event) => { handleFiles(event.currentTarget.files); event.currentTarget.value = '' }} /></label></div>
      {error && <p className="tech-form-error" role="alert">{error}</p>}
      {photos.length > 0 ? <div className="tech-photo-grid">{photos.map((photo) => <figure className="tech-photo-preview" key={photo.id}><img src={photo.url} alt={`Preview: ${photo.name}`} /><figcaption><span title={photo.name}>{photo.name}</span>{onRemove && photo.file && <button type="button" aria-label={`Remove photo ${photo.name}`} onClick={() => onRemove(photo.id)}><Trash2 size={14} /></button>}</figcaption></figure>)}</div> : <div className="tech-photo-empty"><ImagePlus size={17} /><span>No photos attached yet</span></div>}
    </section>
  )
}

