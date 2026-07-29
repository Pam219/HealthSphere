'use client'

import { useState } from 'react'
import { Plus, TrendingUp, X } from 'lucide-react'
import { Card, CTA, Pill, StatusBadge, Disclaimer } from '@/components/hs/ui'
import { AreaTrend, BPTrend } from '@/components/hs/charts'
import { vitalTrends, metricCards } from '@/lib/mock-data'

const ranges = ['1 Week', '1 Month', '6 Months', '1 Year']

const metricTabs = [
  { key: 'bp', label: 'Blood Pressure', unit: 'mmHg' },
  { key: 'sugar', label: 'Blood Sugar', unit: 'mg/dL' },
  { key: 'bmi', label: 'BMI', unit: 'kg/m²' },
  { key: 'hr', label: 'Heart Rate', unit: 'bpm' },
]

function LogModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-t-3xl border border-border bg-card p-6 shadow-soft-lg sm:rounded-3xl">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Log a vital</h3>
          <button onClick={onClose} aria-label="Close" className="text-text-muted hover:text-foreground">
            <X className="size-5" />
          </button>
        </div>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            onClose()
          }}
        >
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Metric</label>
            <select className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-sage focus:ring-2 focus:ring-sage/20">
              {['Weight', 'BMI', 'Blood Pressure', 'Blood Sugar', 'Temperature', 'SpO2'].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Value</label>
              <input
                placeholder="e.g. 118"
                className="h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm outline-none focus:border-sage focus:ring-2 focus:ring-sage/20"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Date</label>
              <input
                type="date"
                className="h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm outline-none focus:border-sage focus:ring-2 focus:ring-sage/20"
              />
            </div>
          </div>
          <CTA type="submit" size="lg" className="w-full">
            Save reading
          </CTA>
        </form>
      </div>
    </div>
  )
}

export default function MetricsPage() {
  const [range, setRange] = useState('1 Week')
  const [active, setActive] = useState('bp')
  const [open, setOpen] = useState(false)

  const current = metricTabs.find((m) => m.key === active)!

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Vitals & Metrics</h1>
          <p className="mt-1 text-text-muted">Track your readings and watch long-term trends unfold.</p>
        </div>
        <CTA onClick={() => setOpen(true)}>
          <Plus className="size-4" />
          Log a vital
        </CTA>
      </div>

      {/* Latest readings */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {metricCards.map((m) => (
          <Card key={m.key} className="p-4">
            <p className="text-xs text-text-muted">{m.label}</p>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-semibold tabular-nums">{m.value}</span>
              <span className="text-xs text-text-light">{m.unit}</span>
            </div>
            <StatusBadge status="normal" className="mt-3">
              Normal
            </StatusBadge>
          </Card>
        ))}
      </div>

      {/* Chart panel */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {metricTabs.map((m) => (
              <Pill key={m.key} active={active === m.key} onClick={() => setActive(m.key)}>
                {m.label}
              </Pill>
            ))}
          </div>
          <div className="flex gap-1.5">
            {ranges.map((r) => (
              <Pill key={r} active={range === r} onClick={() => setRange(r)}>
                {r}
              </Pill>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <p className="mb-4 text-sm text-text-muted">
            {current.label} · {current.unit} · {range}
          </p>
          {active === 'bp' ? (
            <BPTrend data={vitalTrends.bloodPressure} height={300} />
          ) : active === 'sugar' ? (
            <AreaTrend data={vitalTrends.bloodSugar} dataKey="value" color="var(--slate-accent)" height={300} name="Blood Sugar" />
          ) : active === 'bmi' ? (
            <AreaTrend data={vitalTrends.bmi} dataKey="value" color="var(--terracotta)" height={300} name="BMI" />
          ) : (
            <AreaTrend data={vitalTrends.heartRate} dataKey="value" color="var(--sage)" height={300} name="Heart Rate" />
          )}
        </div>
      </Card>

      {/* AI trend summary */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-sage-tint text-sage">
              <TrendingUp className="size-4" />
            </span>
            <h3 className="font-semibold">Monthly AI Trend Summary</h3>
          </div>
          <p className="mt-4 leading-relaxed text-text-muted">
            Your blood pressure has stayed within a healthy band with low day-to-day variability — a good sign of
            steady cardiovascular health. Blood sugar readings are consistent and well-controlled. No automated
            alerts were triggered this period.
          </p>
          <div className="mt-4">
            <Disclaimer />
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold">Automated Alerts</h3>
          <div className="mt-4 space-y-3">
            <div className="flex items-start gap-3 rounded-2xl bg-subtle p-3">
              <span className="mt-0.5 size-2 shrink-0 rounded-full bg-status-normal" />
              <p className="text-sm text-text-muted">All readings within normal range this week.</p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-secondary/60 p-3">
              <span className="mt-0.5 size-2 shrink-0 rounded-full bg-status-warning" />
              <p className="text-sm text-text-muted">
                Consider logging SpO2 more regularly — last reading was 6 days ago.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {open && <LogModal onClose={() => setOpen(false)} />}
    </div>
  )
}
