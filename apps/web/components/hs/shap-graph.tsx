import { cn } from '@/lib/utils'

export function ShapGraph({ shap }: { shap: { feature: string; value: number }[] }) {
  const max = Math.max(...shap.map((s) => Math.abs(s.value)), 0.5)
  return (
    <div className="space-y-3">
      {shap.map((s) => {
        const pct = (Math.abs(s.value) / max) * 100
        const raises = s.value > 0
        return (
          <div key={s.feature} className="grid grid-cols-[1fr_auto] items-center gap-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">{s.feature}</span>
                <span
                  className={cn(
                    'tabular-nums font-medium',
                    raises ? 'text-terracotta' : 'text-sage',
                  )}
                >
                  {raises ? '+' : ''}
                  {s.value.toFixed(2)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className={cn(
                    'h-full rounded-r-full transition-all',
                    raises ? 'bg-terracotta' : 'bg-sage',
                  )}
                  style={{ width: `${pct}%`, opacity: 0.55 + (pct / 100) * 0.45 }}
                />
              </div>
            </div>
          </div>
        )
      })}
      <div className="flex items-center gap-4 pt-1 text-xs text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-terracotta" /> Raises risk
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-sage" /> Lowers risk
        </span>
      </div>
    </div>
  )
}

export function ConfidenceBar({ name, value }: { name: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium">{name}</span>
        <span className="tabular-nums text-text-muted">{value}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-subtle">
        <div className="h-full rounded-full bg-sage" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
