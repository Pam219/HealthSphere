import Link from 'next/link'
import { AuthShell, Field } from '@/components/hs/auth-shell'
import { CTA } from '@/components/hs/ui'

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue your health journey."
      footer={
        <>
          New to HealthSphere?{' '}
          <Link href="/signup" className="font-medium text-sage hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form className="space-y-4">
        <Field label="Email" id="email" type="email" placeholder="you@example.com" autoComplete="email" />
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <Link href="/login" className="text-xs text-text-muted hover:text-foreground">
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            className="h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm outline-none transition-colors placeholder:text-text-light focus:border-sage focus:ring-2 focus:ring-sage/20"
          />
        </div>
        <CTA href="/dashboard" size="lg" className="w-full">
          Log in
        </CTA>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-text-light">
        <span className="h-px flex-1 bg-border" />
        or continue with
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <CTA href="/dashboard" variant="outline" size="md">
          Google
        </CTA>
        <CTA href="/dashboard" variant="outline" size="md">
          Apple
        </CTA>
      </div>
    </AuthShell>
  )
}
