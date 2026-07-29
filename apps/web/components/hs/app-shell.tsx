'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import {
  LayoutDashboard,
  Sparkles,
  Clock,
  HeartPulse,
  MessageCircle,
  Pill,
  MapPin,
  ShieldAlert,
  UserRound,
  Bell,
  Menu,
  X,
  Search,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { user } from '@/lib/mock-data'
import { Logo } from '@/components/hs/logo'

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/predict', label: 'AI Predictor', icon: Sparkles },
  { href: '/history', label: 'Timeline', icon: Clock },
  { href: '/metrics', label: 'Vitals', icon: HeartPulse },
  { href: '/chat', label: 'AI Chat', icon: MessageCircle },
  { href: '/medicines', label: 'Medicines', icon: Pill },
  { href: '/hospitals', label: 'Hospitals', icon: MapPin },
  { href: '/emergency', label: 'Emergency', icon: ShieldAlert },
  { href: '/profile', label: 'Profile', icon: UserRound },
]

function useGreeting() {
  const [greeting, setGreeting] = useState('Welcome back')
  useEffect(() => {
    const h = new Date().getHours()
    setGreeting(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening')
  }, [])
  return greeting
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {nav.map((item) => {
        const active = pathname === item.href
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-sage-tint text-accent-foreground'
                : 'text-text-muted hover:bg-subtle hover:text-foreground',
            )}
          >
            <Icon className={cn('size-[18px]', active ? 'text-sage' : 'text-text-light group-hover:text-text-muted')} />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function UserChip() {
  return (
    <div className="mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-border bg-subtle p-3">
      <span className="flex size-9 items-center justify-center rounded-full bg-sage text-sm font-semibold text-primary-foreground">
        {user.firstName.charAt(0)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
        <p className="truncate text-xs text-text-muted">{user.email}</p>
      </div>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const greeting = useGreeting()

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center px-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Logo className="size-7" />
            <span className="text-lg font-semibold tracking-tight">HealthSphere</span>
          </Link>
        </div>
        <SidebarNav />
        <UserChip />
      </aside>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-sidebar shadow-soft-lg">
            <div className="flex h-16 items-center justify-between px-6">
              <Link href="/dashboard" className="flex items-center gap-2" onClick={() => setOpen(false)}>
                <Logo className="size-7" />
                <span className="text-lg font-semibold tracking-tight">HealthSphere</span>
              </Link>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-text-muted">
                <X className="size-5" />
              </button>
            </div>
            <SidebarNav onNavigate={() => setOpen(false)} />
            <UserChip />
          </aside>
        </div>
      ) : null}

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="text-text-muted lg:hidden"
          >
            <Menu className="size-6" />
          </button>
          <div>
            <p className="text-xs text-text-muted">{greeting},</p>
            <p className="text-sm font-semibold text-foreground">{user.firstName}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm text-text-light sm:flex">
              <Search className="size-4" />
              <input
                placeholder="Search health records..."
                className="w-40 bg-transparent text-foreground outline-none placeholder:text-text-light"
              />
            </div>
            <button
              aria-label="Notifications"
              className="relative flex size-10 items-center justify-center rounded-full border border-border bg-card text-text-muted hover:bg-subtle"
            >
              <Bell className="size-[18px]" />
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-terracotta" />
            </button>
            <Link
              href="/profile"
              aria-label="Profile"
              className="flex size-10 items-center justify-center rounded-full bg-sage text-sm font-semibold text-primary-foreground"
            >
              {user.firstName.charAt(0)}
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}
