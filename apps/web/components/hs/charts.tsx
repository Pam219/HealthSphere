'use client'

import { useState, useEffect } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const axisProps = {
  tick: { fill: 'var(--text-muted)', fontSize: 11 },
  tickLine: false,
  axisLine: false,
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-soft-md">
      <p className="mb-1 text-xs font-medium text-text-muted">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="text-sm font-semibold tabular-nums" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

export function AreaTrend({
  data,
  dataKey,
  color = 'var(--sage)',
  height = 220,
  name = 'Value',
  showAxes = true,
}: {
  data: any[]
  dataKey: string
  color?: string
  height?: number
  name?: string
  showAxes?: boolean
}) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div style={{ height }} className="w-full bg-subtle/30 rounded-2xl animate-pulse" />
  }

  const id = `grad-${dataKey}`
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: showAxes ? -12 : 0, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.18} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {showAxes && <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />}
        {showAxes && <XAxis dataKey="label" {...axisProps} />}
        {showAxes && <YAxis {...axisProps} width={36} />}
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border)' }} />
        <Area
          type="monotone"
          dataKey={dataKey}
          name={name}
          stroke={color}
          strokeWidth={2.5}
          fill={`url(#${id})`}
          dot={false}
          activeDot={{ r: 4, fill: color }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function BPTrend({ data, height = 260 }: { data: any[]; height?: number }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div style={{ height }} className="w-full bg-subtle/30 rounded-2xl animate-pulse" />
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" {...axisProps} />
        <YAxis {...axisProps} width={36} domain={[60, 140]} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border)' }} />
        <Line type="monotone" dataKey="systolic" name="Systolic" stroke="var(--sage)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
        <Line type="monotone" dataKey="diastolic" name="Diastolic" stroke="var(--slate-accent)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function MiniSpark({ data, dataKey, color = 'var(--sage)' }: { data: any[]; dataKey: string; color?: string }) {
  return <AreaTrend data={data} dataKey={dataKey} color={color} height={56} showAxes={false} />
}
