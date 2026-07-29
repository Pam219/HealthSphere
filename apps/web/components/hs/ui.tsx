import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-border bg-card p-6 shadow-soft-sm transition-shadow',
        className,
      )}
      {...props}
    />
  )
}

const statusStyles: Record<string, string> = {
  normal: 'bg-accent text-accent-foreground',
  low: 'bg-accent text-accent-foreground',
  moderate: 'bg-[color-mix(in_srgb,var(--status-warning)_18%,transparent)] text-[#a9711f]',
  warning: 'bg-[color-mix(in_srgb,var(--status-warning)_18%,transparent)] text-[#a9711f]',
  high: 'bg-[color-mix(in_srgb,var(--status-alert)_16%,transparent)] text-[#b04a3f]',
  alert: 'bg-[color-mix(in_srgb,var(--status-alert)_16%,transparent)] text-[#b04a3f]',
  info: 'bg-[color-mix(in_srgb,var(--status-info)_16%,transparent)] text-[#4c6773]',
  neutral: 'bg-subtle text-text-muted',
}

export function StatusBadge({
  status = 'neutral',
  children,
  className,
}: {
  status?: string
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        statusStyles[status] ?? statusStyles.neutral,
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Pill({
  active,
  className,
  ...props
}: ComponentProps<'button'> & { active?: boolean }) {
  return (
    <button
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
        active
          ? 'border-sage bg-sage-tint text-accent-foreground'
          : 'border-border bg-subtle text-text-muted hover:border-sage/40 hover:text-foreground',
        className,
      )}
      {...props}
    />
  )
}

type CTAProps = {
  children: ReactNode
  className?: string
  variant?: 'primary' | 'outline' | 'ghost' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  href?: string
} & Omit<ComponentProps<'button'>, 'ref'>

const ctaVariants: Record<string, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-soft-sm',
  secondary: 'bg-terracotta text-primary-foreground hover:bg-terracotta/90 shadow-soft-sm',
  outline: 'border border-border bg-card text-foreground hover:bg-subtle',
  ghost: 'text-foreground hover:bg-subtle',
}

const ctaSizes: Record<string, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
}

export function CTA({ children, className, variant = 'primary', size = 'md', href, ...props }: CTAProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50 disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
    ctaVariants[variant],
    ctaSizes[size],
    className,
  )
  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    )
  }
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-2', className)}>
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">{eyebrow}</p>
      ) : null}
      <h2 className="text-2xl font-semibold tracking-tight text-balance text-foreground">{title}</h2>
      {description ? <p className="max-w-2xl leading-relaxed text-text-muted">{description}</p> : null}
    </div>
  )
}

export function Disclaimer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-start gap-2 rounded-2xl bg-subtle p-3 text-xs leading-relaxed text-text-muted',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-text-light" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8h.01M11 12h1v4h1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>
        HealthSphere AI provides informational guidance only and is not a substitute for professional
        medical advice, diagnosis, or treatment. Always consult a qualified physician.
      </span>
    </div>
  )
}

export function Ring({ value, size = 132, label }: { value: number; size?: number; label?: string }) {
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--sage-tint)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--sage)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tabular-nums text-foreground">{value}</span>
        {label ? <span className="text-xs text-text-muted">{label}</span> : null}
      </div>
    </div>
  )
}
