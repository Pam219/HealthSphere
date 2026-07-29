import Image from 'next/image'
import Link from 'next/link'
import {
  Sparkles,
  BarChart3,
  HeartPulse,
  MessageCircle,
  ShieldCheck,
  Lock,
  FileCheck2,
  ArrowRight,
  Stethoscope,
} from 'lucide-react'
import { PublicNav } from '@/components/hs/public-nav'
import { PreviewCard } from '@/components/hs/preview-card'
import { CTA, Card } from '@/components/hs/ui'
import { Logo } from '@/components/hs/logo'

const features = [
  {
    icon: Sparkles,
    title: 'AI Disease Predictor',
    desc: 'Enter your symptoms and receive ranked, confidence-scored predictions in seconds.',
  },
  {
    icon: BarChart3,
    title: 'Explainable AI',
    desc: 'SHAP-based feature graphs show exactly why each prediction was made — no black boxes.',
  },
  {
    icon: HeartPulse,
    title: 'Vitals Tracking',
    desc: 'Log BP, blood sugar, BMI and SpO2 and watch your trends unfold over time.',
  },
  {
    icon: MessageCircle,
    title: 'AI Health Chat',
    desc: 'A context-aware assistant that understands your history and speaks plainly.',
  },
  {
    icon: FileCheck2,
    title: 'Personal Health Record',
    desc: 'A persistent medical timeline with downloadable PDF health reports.',
  },
  {
    icon: Stethoscope,
    title: 'Smart Utilities',
    desc: 'Medicine lookup, nearby hospital finder and an emergency ICE card.',
  },
]

const badges = [
  { icon: Lock, label: 'End-to-end encrypted' },
  { icon: ShieldCheck, label: 'HIPAA-aligned practices' },
  { icon: FileCheck2, label: 'You own your data' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-text-muted">
            <span className="size-1.5 rounded-full bg-status-normal" />
            Your calm, intelligent health companion
          </span>
          <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Understand your health,{' '}
            <span className="font-serif italic font-normal text-sage">gently</span> and clearly.
          </h1>
          <p className="max-w-lg text-lg leading-relaxed text-text-muted text-pretty">
            HealthSphere AI logs your long-term health metrics, explains every prediction it makes,
            and guides your next steps — all in a space designed to feel calm, not clinical.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <CTA href="/predict" size="lg">
              Check symptoms
              <ArrowRight className="size-4" />
            </CTA>
            <CTA href="/dashboard" variant="outline" size="lg">
              View demo
            </CTA>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2">
            {badges.map((b) => (
              <div key={b.label} className="flex items-center gap-2 text-sm text-text-muted">
                <b.icon className="size-4 text-sage" />
                {b.label}
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-sage-tint/60 blur-2xl" aria-hidden="true" />
          <div className="grid gap-4">
            <div className="overflow-hidden rounded-4xl border border-border shadow-soft-md">
              <Image
                src="/hero-wellness.png"
                alt="A calm arrangement of sage and terracotta wellness objects on warm linen"
                width={720}
                height={420}
                className="h-44 w-full object-cover sm:h-52"
                priority
              />
            </div>
            <PreviewCard />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">Everything in one place</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            A complete health companion, thoughtfully designed
          </h2>
          <p className="mt-3 leading-relaxed text-text-muted">
            Six connected tools that turn scattered symptoms and numbers into clear, explainable insight.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="hover:shadow-soft-md">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-sage-tint text-sage">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Preview band */}
      <section id="preview" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-4xl border border-border bg-subtle p-6 sm:p-10 lg:grid-cols-2">
          <div className="space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">Explainable by design</p>
            <h2 className="text-3xl font-semibold tracking-tight text-balance">
              See <span className="font-serif italic font-normal text-sage">why</span>, not just what
            </h2>
            <p className="leading-relaxed text-text-muted text-pretty">
              Every prediction comes with a SHAP feature breakdown, a confidence score, and a plain-language
              explanation with recommended next steps. You&apos;re always in the loop.
            </p>
            <ul className="space-y-3 text-sm">
              {[
                'Ranked disease candidates with confidence scores',
                'Feature importance graph in soothing earth tones',
                'LLM guidance with clear next steps',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex size-5 items-center justify-center rounded-full bg-sage text-primary-foreground">
                    <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <CTA href="/predict">
              Try the predictor
              <ArrowRight className="size-4" />
            </CTA>
          </div>
          <PreviewCard />
        </div>
      </section>

      {/* Privacy */}
      <section id="privacy" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="flex flex-col items-center gap-6 rounded-4xl p-10 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-sage-tint text-sage">
            <ShieldCheck className="size-7" />
          </span>
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance">
            Private by default, calming by design
          </h2>
          <p className="max-w-xl leading-relaxed text-text-muted">
            Your health data is encrypted and never sold. HealthSphere is built to reduce anxiety, not add to it.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {badges.map((b) => (
              <span
                key={b.label}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-subtle px-4 py-2 text-sm text-text-muted"
              >
                <b.icon className="size-4 text-sage" />
                {b.label}
              </span>
            ))}
          </div>
        </Card>
      </section>

      {/* Disclaimer banner */}
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-subtle p-4 text-center text-xs leading-relaxed text-text-muted">
          HealthSphere AI provides informational guidance only and is not a substitute for professional
          medical advice, diagnosis, or treatment. In an emergency, call your local emergency number.
        </div>
      </div>

      {/* Footer */}
      <footer className="mx-auto mt-12 w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <div className="flex items-center gap-2">
            <Logo className="size-7" />
            <span className="font-semibold tracking-tight">HealthSphere AI</span>
          </div>
          <p className="text-sm text-text-muted">© {new Date().getFullYear()} HealthSphere. Designed to feel calm.</p>
          <div className="flex gap-6 text-sm text-text-muted">
            <Link href="/login" className="hover:text-foreground">Log in</Link>
            <Link href="/signup" className="hover:text-foreground">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
