import { Ring } from '@/components/hs/ui'
import { HeartPulse, Activity } from 'lucide-react'

export function PreviewCard() {
  return (
    <div className="rounded-4xl border border-border bg-card p-5 shadow-soft-lg">
      <div className="rounded-3xl bg-subtle p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-text-muted">Good morning, Sarah</p>
            <p className="text-sm font-semibold">Your health overview</p>
          </div>
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
            Steady
          </span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-1 flex flex-col items-center justify-center rounded-2xl bg-card p-4 shadow-soft-sm">
            <Ring value={94} size={92} label="Score" />
          </div>
          <div className="col-span-2 flex flex-col gap-3">
            <div className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft-sm">
              <span className="flex size-9 items-center justify-center rounded-xl bg-sage-tint text-sage">
                <HeartPulse className="size-5" />
              </span>
              <div>
                <p className="text-xs text-text-muted">Blood Pressure</p>
                <p className="text-sm font-semibold tabular-nums">118/78 mmHg</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft-sm">
              <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-terracotta">
                <Activity className="size-5" />
              </span>
              <div>
                <p className="text-xs text-text-muted">Heart Rate</p>
                <p className="text-sm font-semibold tabular-nums">72 bpm</p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 rounded-2xl bg-card p-4 shadow-soft-sm">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-text-muted">Recent prediction</span>
            <span className="font-medium text-sage">82% confidence</span>
          </div>
          <p className="text-sm font-medium">Low risk · Seasonal Influenza</p>
          <div className="mt-3 flex h-16 items-end gap-1.5">
            {[40, 55, 48, 70, 62, 80, 74, 90, 84, 60, 72, 68].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-full bg-sage/70"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
