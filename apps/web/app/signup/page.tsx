import Link from 'next/link'
import { AuthShell, Field } from '@/components/hs/auth-shell'
import { CTA } from '@/components/hs/ui'

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start tracking your health in a space that feels calm."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-sage hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form className="space-y-4">
        <Field label="Full name" id="name" placeholder="Sarah Anderson" autoComplete="name" />
        <Field label="Email" id="email" type="email" placeholder="you@example.com" autoComplete="email" />
        <Field label="Password" id="password" type="password" placeholder="Create a password" autoComplete="new-password" />
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-text-muted">
          <input type="checkbox" className="mt-0.5 size-4 rounded border-border accent-[var(--sage)]" />
          I agree to the Terms of Service and understand HealthSphere provides informational guidance only.
        </label>
        <CTA href="/onboarding" size="lg" className="w-full">
          Create account
        </CTA>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-text-light">
        <span className="h-px flex-1 bg-border" />
        or sign up with
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <CTA href="/onboarding" variant="outline" size="md">
          Google
        </CTA>
        <CTA href="/onboarding" variant="outline" size="md">
          Apple
        </CTA>
      </div>
    </AuthShell>
  )
}
