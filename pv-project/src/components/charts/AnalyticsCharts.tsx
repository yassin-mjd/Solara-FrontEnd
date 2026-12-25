import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ChartPoint, InstallationPoint, StatusPoint } from '../../data/adminDashboard'
import Panel from '../ui/Panel'

const tooltipStyle = {
  border: '1px solid #e8eee9',
  borderRadius: 12,
  boxShadow: '0 12px 30px rgba(20, 52, 39, .12)',
  fontSize: 14,
}

function formatMad(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value)
}

export function RevenueChart({ data }: { data: ChartPoint[] }) {
  const [range, setRange] = useState<'6M' | '12M'>('12M')
  const visibleData = useMemo(() => range === '6M' ? data.slice(-6) : data, [data, range])
  const total = visibleData.reduce((sum, item) => sum + item.revenue, 0)

  return (
    <Panel
      title="Revenue overview"
      subtitle="Monthly values from paid invoices denominated in MAD"
      className="chart-panel revenue-panel"
      action={<div className="segmented-control" role="group" aria-label="Revenue chart time range">{(['6M', '12M'] as const).map((option) => <button key={option} className={range === option ? 'is-selected' : ''} type="button" aria-pressed={range === option} onClick={() => setRange(option)}>{option}</button>)}</div>}
    >
      <div className="chart-legend"><span><i className="legend-dot legend-dot--green" />Revenue · MAD</span><strong>{formatMad(total)} <small>{range} total</small></strong></div>
      <div className="revenue-chart chart-area">
        {total > 0 ? <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={visibleData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#edf1ee" strokeDasharray="3 4" vertical={false} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} minTickGap={12} tick={{ fill: '#52635a', fontSize: 13 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} minTickGap={12} tick={{ fill: '#52635a', fontSize: 13 }} tickFormatter={(value: number) => new Intl.NumberFormat(undefined, { notation: 'compact' }).format(value)} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${formatMad(Number(value))} MAD`, 'Revenue']} labelStyle={{ color: '#1b2a24', fontWeight: 700 }} />
            <Area type="monotone" dataKey="revenue" stroke="#1d6b50" strokeWidth={3} fill="#dcece2" activeDot={{ r: 5, strokeWidth: 3, stroke: '#fff', fill: '#1d6b50' }} />
          </AreaChart>
        </ResponsiveContainer> : <div className="empty-state"><strong>No paid invoices in this period</strong><p>Revenue will appear after invoices are recorded.</p></div>}
      </div>
    </Panel>
  )
}

export function ProjectStatusChart({ data }: { data: StatusPoint[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const visibleData = data.filter((item) => item.value > 0)

  return (
    <Panel title="Project status" subtitle={`${total.toLocaleString()} projects returned by the API`} className="chart-panel status-panel">
      {total ? <div className="status-chart-layout">
        <div className="donut-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={visibleData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius="67%" outerRadius="91%" paddingAngle={3} stroke="none" startAngle={90} endAngle={-270}>
                {visibleData.map((item) => <Cell key={item.name} fill={item.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [value, name]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center"><strong>{total.toLocaleString()}</strong><span>projects</span></div>
        </div>
        <div className="status-legend">
          {visibleData.map((item) => <div className="status-legend__item" key={item.name}><span className="status-legend__label"><i style={{ background: item.color }} />{item.name}</span><strong>{item.value}</strong></div>)}
        </div>
      </div> : <div className="empty-state"><strong>No projects to chart</strong><p>The chart will reflect project statuses saved in the platform.</p></div>}
      <div className="status-footer"><span><i />Portfolio total</span><strong>{total.toLocaleString()}</strong></div>
    </Panel>
  )
}

export function MonthlyRequestsChart({ data }: { data: ChartPoint[] }) {
  const totalRequests = data.reduce((sum, point) => sum + point.requests, 0)
  return (
    <Panel title="Incoming requests" subtitle="Monthly requests recorded in the database" className="chart-panel requests-chart-panel" action={<span className="chart-period">Last 12 months <span>⌄</span></span>}>
      <div className="requests-chart chart-area">
        {totalRequests > 0 ? <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 4, left: 0, bottom: 0 }} barCategoryGap="30%">
            <CartesianGrid stroke="#edf1ee" strokeDasharray="3 4" vertical={false} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} minTickGap={12} tick={{ fill: '#8b9890', fontSize: 10 }} dy={9} />
            <YAxis axisLine={false} tickLine={false} minTickGap={12} tick={{ fill: '#52635a', fontSize: 13 }} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => [value, 'Requests']} />
            <Bar dataKey="requests" fill="#b9dccb" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer> : <div className="empty-state"><strong>No requests in this period</strong><p>Monthly totals will appear as requests are saved.</p></div>}
      </div>
    </Panel>
  )
}

export function InstallationTypesChart({ data }: { data: InstallationPoint[] }) {
  const visibleData = data.filter((item) => item.projects > 0)
  return (
    <Panel title="Installation types" subtitle="Installation requests grouped by the saved request type" className="chart-panel installation-chart-panel">
      {visibleData.length ? <div className="installation-chart chart-area">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart layout="vertical" data={visibleData} margin={{ top: 2, right: 22, left: 0, bottom: 0 }} barSize={9}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={142} tick={{ fill: '#52635a', fontSize: 13 }} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => [value, 'Requests']} cursor={{ fill: '#f7faf7' }} />
            <Bar dataKey="projects" radius={[0, 5, 5, 0]}>
              {visibleData.map((item) => <Cell key={item.name} fill={item.color} />)}
              <LabelList dataKey="projects" position="right" fill="#5c6b62" fontSize={13} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div> : <div className="empty-state"><strong>No installation requests</strong><p>Type distribution will appear when installation requests are saved.</p></div>}
    </Panel>
  )
}
