'use client'

import { useState } from 'react'
import { Search, Sparkles, X, Save, BookmarkCheck, Loader2 } from 'lucide-react'
import { Card, CTA, Pill, StatusBadge, Disclaimer } from '@/components/hs/ui'
import { ShapGraph, ConfidenceBar } from '@/components/hs/shap-graph'
import { symptomCategories, recentPredictions } from '@/lib/mock-data'

const result = recentPredictions[0]

export default function PredictPage() {
  const [selected, setSelected] = useState<string[]>(['Fever', 'Fatigue'])
  const [query, setQuery] = useState('')
  const [severity, setSeverity] = useState('Moderate')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  const toggle = (s: string) =>
    setSelected((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))

  const runPrediction = () => {
    setLoading(true)
    setOpen(true)
    setSaved(false)
    setTimeout(() => setLoading(false), 1100)
  }

  const filtered = symptomCategories
    .map((c) => ({
      ...c,
      symptoms: c.symptoms.filter((s) => s.toLowerCase().includes(query.toLowerCase())),
    }))
    .filter((c) => c.symptoms.length > 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">AI Disease Predictor</h1>
        <p className="mt-1 text-text-muted">
          Select your symptoms for an explainable, confidence-scored insight.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <label className="text-sm font-medium">Search symptoms</label>
            <div className="mt-2 flex h-11 items-center gap-2 rounded-xl border border-border bg-subtle px-3.5">
              <Search className="size-4 text-text-light" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try 'fever', 'cough', 'headache'..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-text-light"
              />
            </div>

            {selected.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium text-text-muted">Selected ({selected.length})</p>
                <div className="flex flex-wrap gap-2">
                  {selected.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1.5 text-xs font-medium text-accent-foreground"
                    >
                      {s}
                      <button onClick={() => toggle(s)} aria-label={`Remove ${s}`}>
                        <X className="size-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 space-y-4">
              {filtered.map((c) => (
                <div key={c.category}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-light">
                    {c.category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {c.symptoms.map((s) => (
                      <Pill key={s} active={selected.includes(s)} onClick={() => toggle(s)}>
                        {s}
                      </Pill>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold">Severity</h3>
            <div className="mt-3 flex flex-col gap-2">
              {['Mild', 'Moderate', 'Severe'].map((s) => (
                <button
                  key={s}
                  onClick={() => setSeverity(s)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                    severity === s
                      ? 'border-sage bg-sage-tint text-accent-foreground'
                      : 'border-border bg-card text-text-muted hover:bg-subtle'
                  }`}
                >
                  {s}
                  <span
                    className={`size-4 rounded-full border-2 ${
                      severity === s ? 'border-sage bg-sage' : 'border-border'
                    }`}
                  />
                </button>
              ))}
            </div>
          </Card>

          <Card className="bg-sage-tint/70">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-sage" />
              <h3 className="font-semibold">Ready to analyze</h3>
            </div>
            <p className="mt-1 text-sm text-text-muted">
              {selected.length} symptom{selected.length === 1 ? '' : 's'} · {severity} severity
            </p>
            <CTA
              onClick={runPrediction}
              disabled={selected.length === 0}
              size="lg"
              className="mt-4 w-full"
            >
              <Sparkles className="size-4" />
              Run prediction
            </CTA>
          </Card>

          <Disclaimer />
        </div>
      </div>

      {/* Results drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-full max-w-lg flex-col overflow-y-auto bg-background shadow-soft-lg">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/90 px-6 py-4 backdrop-blur">
              <div>
                <p className="text-xs text-text-muted">Prediction results</p>
                <h3 className="font-semibold">Explainable AI Insight</h3>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-text-muted hover:text-foreground">
                <X className="size-5" />
              </button>
            </div>

            {loading ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-text-muted">
                <Loader2 className="size-8 animate-spin text-sage" />
                <p className="text-sm">Analyzing your symptoms...</p>
              </div>
            ) : (
              <div className="space-y-5 p-6">
                <Card className="bg-sage-tint/60">
                  <div className="flex items-center justify-between">
                    <StatusBadge status="low">Low risk</StatusBadge>
                    <span className="text-sm font-medium text-sage tabular-nums">{result.confidence}% confidence</span>
                  </div>
                  <h4 className="mt-3 text-xl font-semibold">{result.title}</h4>
                  <p className="text-sm text-text-muted">{result.category} condition</p>
                </Card>

                <Card>
                  <h4 className="mb-4 font-semibold">Top Predictions</h4>
                  <div className="space-y-4">
                    {result.candidates.map((c) => (
                      <ConfidenceBar key={c.name} name={c.name} value={c.confidence} />
                    ))}
                  </div>
                </Card>

                <Card>
                  <h4 className="mb-1 font-semibold">Why this prediction?</h4>
                  <p className="mb-4 text-xs text-text-muted">
                    SHAP feature contributions — how each factor influenced the result.
                  </p>
                  <ShapGraph shap={result.shap} />
                </Card>

                <Card>
                  <h4 className="mb-2 font-semibold">AI Explanation & Next Steps</h4>
                  <p className="text-sm leading-relaxed text-text-muted">{result.summary}</p>
                  <div className="mt-4">
                    <Disclaimer />
                  </div>
                </Card>

                <CTA
                  onClick={() => setSaved(true)}
                  variant={saved ? 'outline' : 'primary'}
                  size="lg"
                  className="w-full"
                >
                  {saved ? (
                    <>
                      <BookmarkCheck className="size-4" />
                      Saved to Health History
                    </>
                  ) : (
                    <>
                      <Save className="size-4" />
                      Save to Health History
                    </>
                  )}
                </CTA>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
