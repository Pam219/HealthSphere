import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  ShieldAlert,
  FileDown,
  TrendingUp,
} from 'lucide-react'
import { Card, CTA, Ring, StatusBadge, Disclaimer } from '@/components/hs/ui'
import { AreaTrend, BPTrend, MiniSpark } from '@/components/hs/charts'
import {
  healthScore,
  metricCards,
  vitalTrends,
  recentPredictions,
  user,
} from '@/lib/mock-data'

const sparkMap: Record<string, { data: any[]; key: string; color: string }> = {
  bp: { data: vitalTrends.bloodPressure, key: 'systolic', color: 'var(--sage)' },
  sugar: { data: vitalTrends.bloodSugar, key: 'value', color: 'var(--slate-accent)' },
  bmi: { data: vitalTrends.bmi, key: 'value', color: 'var(--terracotta)' },
  hr: { data: vitalTrends.heartRate, key: 'value', color: 'var(--sage)' },
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your health overview</h1>
          <p className="mt-1 text-text-muted">Here&apos;s how you&apos;re doing this week, {user.firstName}.</p>
        </div>
        <div className="flex gap-2">
          <CTA href="/emergency" variant="outline" size="sm">
            <ShieldAlert className="size-4" />
            Emergency card
          </CTA>
          <CTA href="/profile" variant="outline" size="sm">
            <FileDown className="size-4" />
            Export PDF
          </CTA>
        </div>
      </div>

      {/* Top row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex items-center gap-5">
          <Ring value={healthScore} label="Health Score" />
          <div>
            <StatusBadge status="normal">Steady</StatusBadge>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">
              Your vitals are steady this week. Keep up your hydration and sleep routine.
            </p>
          </div>
        </Card>

        {/* Action banner */}
        <Card className="flex flex-col justify-between bg-sage-tint/70">
          <div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-card text-sage shadow-soft-sm">
              <Sparkles className="size-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">Feeling unwell today?</h3>
            <p className="mt-1 text-sm leading-relaxed text-text-muted">
              Start a gentle symptom check and get an explainable AI insight.
            </p>
          </div>
          <CTA href="/predict" className="mt-4 w-fit">
            Start symptom check
            <ArrowRight className="size-4" />
          </CTA>
        </Card>

        {/* Recent prediction */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-muted">Recent AI Prediction</p>
              <StatusBadge status="low">Low risk</StatusBadge>
            </div>
            <h3 className="mt-3 text-lg font-semibold">{recentPredictions[0].title}</h3>
            <p className="mt-1 text-sm text-text-muted">
              {recentPredictions[0].confidence}% confidence · {recentPredictions[0].category}
            </p>
          </div>
          <Link href="/history" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-sage hover:underline">
            View in timeline
            <ArrowUpRight className="size-4" />
          </Link>
        </Card>
      </div>

      {/* Metric chips */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {metricCards.map((m) => (
          <Card key={m.key} className="p-4">
            <p className="text-xs text-text-muted">{m.label}</p>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-semibold tabular-nums">{m.value}</span>
              <span className="text-xs text-text-light">{m.unit}</span>
            </div>
            {sparkMap[m.key] ? (
              <div className="mt-2">
                <MiniSpark data={sparkMap[m.key].data} dataKey={sparkMap[m.key].key} color={sparkMap[m.key].color} />
              </div>
            ) : (
              <StatusBadge status="normal" className="mt-3">
                Normal
              </StatusBadge>
            )}
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Blood Pressure Trend</h3>
              <p className="text-xs text-text-muted">Last 7 days · mmHg</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-text-muted">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-sage" /> Systolic
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-slate-accent" /> Diastolic
              </span>
            </div>
          </div>
          <BPTrend data={vitalTrends.bloodPressure} />
        </Card>

        <Card>
          <div className="mb-4">
            <h3 className="font-semibold">Blood Sugar</h3>
            <p className="text-xs text-text-muted">Last 7 days · mg/dL</p>
          </div>
          <AreaTrend data={vitalTrends.bloodSugar} dataKey="value" color="var(--slate-accent)" name="Blood Sugar" />
        </Card>
      </div>

      {/* Monthly summary + feed */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-sage-tint text-sage">
              <TrendingUp className="size-4" />
            </span>
            <h3 className="font-semibold">Monthly AI Summary</h3>
          </div>
          <p className="mt-4 leading-relaxed text-text-muted">
            Over the past month, your blood pressure and heart rate have remained comfortably within a healthy
            range. Your BMI trended down slightly, reflecting consistent activity. No concerning patterns were
            detected. Consider logging your sleep to unlock deeper insight next month.
          </p>
          <div className="mt-4">
            <Disclaimer />
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold">Recent Activity</h3>
          <ul className="mt-4 space-y-4">
            {recentPredictions.map((p) => (
              <li key={p.id} className="flex items-start gap-3">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-sage" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-text-muted">
                    {new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ·{' '}
                    {p.confidence}% confidence
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/history" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-sage hover:underline">
            View full timeline
            <ArrowRight className="size-4" />
          </Link>
        </Card>
      </div>
    </div>
  )
}
