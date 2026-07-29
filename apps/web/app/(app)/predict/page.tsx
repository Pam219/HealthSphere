'use client'

import { useState } from 'react'
import { Search, Sparkles, X, Loader2, MessageSquare } from 'lucide-react'
import { Card, CTA, Pill, Disclaimer } from '@/components/hs/ui'
import { symptomCategories } from '@/lib/mock-data'
import { PredictionResultView, AssessmentResponseData } from '@/components/hs/prediction-result-view'
import { submitAssessment } from '@/lib/predict-api'

export default function PredictPage() {
  const [symptomsText, setSymptomsText] = useState('')
  const [selected, setSelected] = useState<string[]>(['Fever', 'Fatigue'])
  const [query, setQuery] = useState('')
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>('moderate')
  const [durationDays, setDurationDays] = useState(2)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [assessmentData, setAssessmentData] = useState<AssessmentResponseData | null>(null)

  const toggle = (s: string) =>
    setSelected((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))

  const runPrediction = async () => {
    setLoading(true)
    setOpen(true)

    try {
      const payload = {
        symptoms_text: symptomsText || null,
        selected_symptoms: selected.map((name) => ({
          name,
          severity,
          duration_days: durationDays,
        })),
        additional_notes: null,
      }

      const data = await submitAssessment(payload)
      setAssessmentData(data)
    } catch (err) {
      console.error('Error running assessment:', err)
    } finally {
      setLoading(false)
    }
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
        <h1 className="text-2xl font-semibold tracking-tight">AI Health Assessment & Disease Predictor</h1>
        <p className="mt-1 text-text-muted">
          Type your symptoms naturally or pick chips below for an explainable, confidence-scored clinical triage.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* Natural Language Freeform Box */}
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="size-4 text-sage" />
              <label className="text-sm font-semibold">Describe your symptoms in plain text</label>
            </div>
            <textarea
              value={symptomsText}
              onChange={(e) => setSymptomsText(e.target.value)}
              rows={3}
              placeholder="e.g. I have had a severe throbbing headache on the right side for 2 days, accompanied by light sensitivity and mild nausea..."
              className="w-full rounded-xl border border-border bg-subtle p-3 text-sm outline-none placeholder:text-text-light focus:border-sage transition-colors resize-none"
            />
          </Card>

          {/* Structured Symptom Selector */}
          <Card>
            <label className="text-sm font-medium">Search & Select Symptom Chips</label>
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
                <p className="mb-2 text-xs font-medium text-text-muted">Selected Symptoms ({selected.length})</p>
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

            <div className="mt-5 space-y-4 max-h-[340px] overflow-y-auto pr-1">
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

        {/* Severity & Duration Options */}
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-sm">Symptom Severity</h3>
            <div className="mt-3 flex flex-col gap-2">
              {(['mild', 'moderate', 'severe'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSeverity(s)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-sm capitalize transition-colors ${
                    severity === s
                      ? 'border-sage bg-sage-tint text-accent-foreground font-medium'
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

            <div className="mt-4 border-t border-border pt-3">
              <label className="text-xs font-medium text-text-muted">Duration (Days)</label>
              <div className="mt-1.5 flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="14"
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full accent-sage"
                />
                <span className="text-xs font-bold text-sage w-12">{durationDays} day{durationDays > 1 ? 's' : ''}</span>
              </div>
            </div>
          </Card>

          <Card className="bg-sage-tint/70">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-sage" />
              <h3 className="font-semibold">Ready to Analyze</h3>
            </div>
            <p className="mt-1 text-xs text-text-muted">
              {selected.length} symptom{selected.length === 1 ? '' : 's'} · {severity} severity · {durationDays}d duration
            </p>
            <CTA
              onClick={runPrediction}
              disabled={selected.length === 0 && !symptomsText.trim()}
              size="lg"
              className="mt-4 w-full"
            >
              <Sparkles className="size-4" />
              Run AI Clinical Assessment
            </CTA>
          </Card>

          <Disclaimer />
        </div>
      </div>

      {/* Results Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-background shadow-soft-lg">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/90 px-6 py-4 backdrop-blur">
              <div>
                <p className="text-xs text-text-muted">HealthSphere AI Triage</p>
                <h3 className="font-semibold text-sm">Explainable Medical Assessment</h3>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-text-muted hover:text-foreground">
                <X className="size-5" />
              </button>
            </div>

            {loading ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-text-muted py-24">
                <Loader2 className="size-9 animate-spin text-sage" />
                <p className="text-sm font-medium">Running LangGraph Clinical Agent...</p>
                <p className="text-xs text-text-light">Analyzing symptoms & checking emergency safety rules</p>
              </div>
            ) : (
              assessmentData && <PredictionResultView data={assessmentData} onClose={() => setOpen(false)} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
