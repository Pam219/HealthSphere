import Link from 'next/link'
import type { ReactNode } from 'react'
import { Logo } from '@/components/hs/logo'
import { ShieldCheck } from 'lucide-react'

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sage p-10 text-primary-foreground lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary-foreground/15">
            <Logo className="size-8 bg-transparent" />
          </span>
          <span className="text-lg font-semibold tracking-tight">HealthSphere</span>
        </Link>
        <div className="max-w-sm space-y-4">
          <h2 className="text-3xl font-semibold leading-tight text-balance">
            A calmer way to understand your health.
          </h2>
          <p className="leading-relaxed text-primary-foreground/80">
            Track vitals, get explainable AI predictions, and keep a complete personal health record —
            all in one soothing space.
          </p>
          <div className="flex items-center gap-2 text-sm text-primary-foreground/80">
            <ShieldCheck className="size-4" />
            Encrypted and private by default
          </div>
        </div>
        <div
          className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-primary-foreground/10"
          aria-hidden="true"
        />
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <Logo className="size-8" />
            <span className="text-lg font-semibold tracking-tight">HealthSphere</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-center text-sm text-text-muted">{footer}</div>
        </div>
      </div>
    </div>
  )
}

export function Field({
  label,
  id,
  type = 'text',
  placeholder,
  autoComplete,
}: {
  label: string
  id: string
  type?: string
  placeholder?: string
  autoComplete?: string
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm outline-none transition-colors placeholder:text-text-light focus:border-sage focus:ring-2 focus:ring-sage/20"
      />
    </div>
  )
}
