import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { Metric } from '../../data/adminDashboard'

type MetricCardProps = {
  metric: Metric
}

export default function MetricCard({ metric }: MetricCardProps) {
  const Icon = metric.icon
  const TrendIcon = metric.trend === 'down' ? ArrowDownRight : ArrowUpRight

  return (
    <article className="metric-card">
      <div className={`metric-icon metric-icon--${metric.tone}`}><Icon size={19} strokeWidth={1.8} /></div>
      <div className="metric-card__body">
        <p className="metric-card__label">{metric.label}</p>
        <div className="metric-card__value-row">
          <strong className="metric-card__value">{metric.value}</strong>
          {metric.change && metric.trend && <span className={`metric-trend metric-trend--${metric.trend}`}><TrendIcon size={14} />{metric.change}</span>}
        </div>
        <span className="metric-card__note">{metric.note}</span>
      </div>
    </article>
  )
}
