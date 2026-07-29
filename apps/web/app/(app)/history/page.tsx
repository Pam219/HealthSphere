'use client'

import { useState } from 'react'
import { X, Calendar } from 'lucide-react'
import { Card, CTA, Pill, StatusBadge, Disclaimer } from '@/components/hs/ui'
import { ShapGraph } from '@/components/hs/shap-graph'
import { recentPredictions, type Prediction } from '@/lib/mock-data'

const riskFilters = ['All', 'Low', 'Moderate', 'High']
const categoryFilters = ['All', 'Respiratory', 'Neurological', 'Immune']

const riskLabel: Record<string, string> = { low: 'Low risk', moderate: 'Moderate', high: 'High risk' }

export default function HistoryPage() {
  const [risk, setRisk] = useState('All')
  const [category, setCategory] = useState('All')
  const [detail, setDetail] = useState<Prediction | null>(null)

  const items = recentPredictions.filter(
    (p) =>
      (risk === 'All' || p.risk === risk.toLowerCase()) &&
      (category === 'All' || p.category === category),
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Health Timeline</h1>
        <p className="mt-1 text-text-muted">A persistent record of your past predictions and health logs.</p>
      </div>

      {/* Filters */}
      <Card className="flex flex-wrap items-center gap-6 p-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-text-muted">Risk</span>
          <div className="flex gap-1.5">
            {riskFilters.map((r) => (
              <Pill key={r} active={risk === r} onClick={() => setRisk(r)}>
                {r}
              </Pill>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-text-muted">Category</span>
          <div className="flex flex-wrap gap-1.5">
            {categoryFilters.map((c) => (
              <Pill key={c} active={category === c} onClick={() => setCategory(c)}>
                {c}
              </Pill>
            ))}
          </div>
        </div>
      </Card>

      {/* Timeline */}
      <div className="relative space-y-4 pl-6">
        <div className="absolute bottom-2 left-[7px] top-2 w-px bg-border" aria-hidden="true" />
        {items.length === 0 && (
          <Card className="ml-[-1.5rem] text-center text-text-muted">No records match these filters.</Card>
        )}
        {items.map((p) => (
          <div key={p.id} className="relative">
            <span className="absolute -left-6 top-6 size-3.5 rounded-full border-2 border-background bg-sage" />
            <Card className="hover:shadow-soft-md">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <Calendar className="size-3.5" />
                    {new Date(p.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <h3 className="mt-1.5 text-lg font-semibold">{p.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {p.symptoms.map((s) => (
                      <span key={s} className="rounded-full bg-subtle px-2.5 py-1 text-xs text-text-muted">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={p.risk}>{riskLabel[p.risk]}</StatusBadge>
                  <span className="text-sm font-medium text-sage tabular-nums">{p.confidence}%</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-text-light">{p.category}</span>
                <CTA variant="outline" size="sm" onClick={() => setDetail(p)}>
                  View details
                </CTA>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Detail modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={() => setDetail(null)} />
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-background p-6 shadow-soft-lg">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Calendar className="size-3.5" />
                  {new Date(detail.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
                <h3 className="mt-1 text-xl font-semibold">{detail.title}</h3>
              </div>
              <button onClick={() => setDetail(null)} aria-label="Close" className="text-text-muted hover:text-foreground">
                <X className="size-5" />
              </button>
            </div>

            <div className="mb-4 flex items-center gap-3">
              <StatusBadge status={detail.risk}>{riskLabel[detail.risk]}</StatusBadge>
              <span className="text-sm font-medium text-sage tabular-nums">{detail.confidence}% confidence</span>
            </div>

            <div className="space-y-5">
              <div>
                <p className="mb-2 text-sm font-semibold">Recorded symptoms</p>
                <div className="flex flex-wrap gap-1.5">
                  {detail.symptoms.map((s) => (
                    <span key={s} className="rounded-full bg-subtle px-2.5 py-1 text-xs text-text-muted">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-3 text-sm font-semibold">Archived SHAP breakdown</p>
                <ShapGraph shap={detail.shap} />
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold">AI summary</p>
                <p className="text-sm leading-relaxed text-text-muted">{detail.summary}</p>
              </div>
              <Disclaimer />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
