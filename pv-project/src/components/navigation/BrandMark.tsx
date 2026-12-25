import { SunMedium } from 'lucide-react'

type BrandMarkProps = {
  inverse?: boolean
  compact?: boolean
}

export default function BrandMark({ inverse = false, compact = false }: BrandMarkProps) {
  return (
    <span className={`brand-mark ${inverse ? 'brand-mark--inverse' : ''} ${compact ? 'brand-mark--compact' : ''}`}>
      <span className="brand-mark__icon"><SunMedium size={23} strokeWidth={1.7} /></span>
      {!compact && <span className="brand-mark__word">solara<span> / ENERGY OPERATIONS</span></span>}
    </span>
  )
}
