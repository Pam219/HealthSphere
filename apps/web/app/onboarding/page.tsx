'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import { Check, ArrowRight, ArrowLeft, User, HeartPulse, Phone } from 'lucide-react'
import { Logo } from '@/components/hs/logo'
import { CTA } from '@/components/hs/ui'
import { cn } from '@/lib/utils'

const steps = [
  { id: 1, label: 'Basic Details', icon: User },
  { id: 2, label: 'Medical History', icon: HeartPulse },
  { id: 3, label: 'Emergency Contact', icon: Phone },
]

function Input({ label, placeholder, type = 'text' }: { label: string; placeholder?: string; type?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm outline-none transition-colors placeholder:text-text-light focus:border-sage focus:ring-2 focus:ring-sage/20"
      />
    </div>
  )
}

function Select({ label, options }: { label: string; options: string[] }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      <select className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none transition-colors focus:border-sage focus:ring-2 focus:ring-sage/20">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  )
}

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const progress = (step / steps.length) * 100

  const next = () => (step < steps.length ? setStep(step + 1) : router.push('/dashboard'))
  const back = () => step > 1 && setStep(step - 1)

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="size-7" />
          <span className="text-lg font-semibold tracking-tight">HealthSphere</span>
        </Link>
        <Link href="/dashboard" className="text-sm text-text-muted hover:text-foreground">
          Skip for now
        </Link>
      </header>

      <main className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Let&apos;s set up your health profile</h1>
          <p className="mt-2 text-text-muted">This helps HealthSphere personalise your insights.</p>
        </div>

        {/* Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((s) => {
              const done = s.id < step
              const active = s.id === step
              const Icon = s.icon
              return (
                <div key={s.id} className="flex flex-1 flex-col items-center gap-2">
                  <span
                    className={cn(
                      'flex size-10 items-center justify-center rounded-full border transition-colors',
                      done && 'border-sage bg-sage text-primary-foreground',
                      active && 'border-sage bg-sage-tint text-sage',
                      !done && !active && 'border-border bg-card text-text-light',
                    )}
                  >
                    {done ? <Check className="size-5" /> : <Icon className="size-5" />}
                  </span>
                  <span className={cn('text-xs font-medium', active ? 'text-foreground' : 'text-text-muted')}>
                    {s.label}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-sage transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft-sm sm:p-8">
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Age" placeholder="28" type="number" />
              <Select label="Gender" options={['Female', 'Male', 'Non-binary', 'Prefer not to say']} />
              <Input label="Height (cm)" placeholder="168" type="number" />
              <Input label="Weight (kg)" placeholder="62" type="number" />
            </div>
          )}
          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Blood Group" options={['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']} />
              <Input label="Allergies" placeholder="e.g. Penicillin, Pollen" />
              <Input label="Chronic Conditions" placeholder="e.g. Mild Asthma" />
              <Input label="Current Medications" placeholder="e.g. Salbutamol Inhaler" />
            </div>
          )}
          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Contact Name" placeholder="James Anderson" />
              <Select label="Relationship" options={['Spouse', 'Parent', 'Sibling', 'Friend', 'Other']} />
              <Input label="Phone Number" placeholder="+1 (555) 000-0000" type="tel" />
              <Input label="Primary Physician" placeholder="Dr. Meera Kapoor" />
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <CTA variant="ghost" onClick={back} className={cn(step === 1 && 'invisible')}>
              <ArrowLeft className="size-4" />
              Back
            </CTA>
            <CTA onClick={next}>
              {step === steps.length ? 'Finish setup' : 'Continue'}
              <ArrowRight className="size-4" />
            </CTA>
          </div>
        </div>
      </main>
    </div>
  )
}
