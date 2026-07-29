import Link from 'next/link'
import { Logo } from '@/components/hs/logo'
import { CTA } from '@/components/hs/ui'

export function PublicNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="size-8" />
          <span className="text-lg font-semibold tracking-tight">HealthSphere</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-text-muted md:flex">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#preview" className="hover:text-foreground">Preview</a>
          <a href="#privacy" className="hover:text-foreground">Privacy</a>
        </nav>
        <div className="flex items-center gap-2">
          <CTA href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
            Log in
          </CTA>
          <CTA href="/signup" size="sm">
            Get started
          </CTA>
        </div>
      </div>
    </header>
  )
}
