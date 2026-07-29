"use client"

import { useState } from "react"
import {
  User,
  Ruler,
  Weight,
  Droplet,
  Stethoscope,
  AlertTriangle,
  Bell,
  Moon,
  ShieldCheck,
  LogOut,
  Pencil,
} from "lucide-react"
import { user } from "@/lib/mock-data"
import { Card, CTA, StatusBadge } from "@/components/hs/ui"

export default function ProfilePage() {
  const [notifications, setNotifications] = useState(true)
  const [reminders, setReminders] = useState(true)
  const [research, setResearch] = useState(false)

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Profile & Settings</h1>
        <p className="text-text-muted">Manage your personal and medical information.</p>
      </header>

      {/* Identity */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex size-16 items-center justify-center rounded-full bg-sage text-2xl font-semibold text-primary-foreground">
              {user.firstName[0]}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">{user.name}</h2>
              <p className="text-sm text-text-muted">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge status="normal">{user.gender}</StatusBadge>
                <StatusBadge status="info">{user.age} yrs</StatusBadge>
                <StatusBadge status="alert">Blood {user.bloodGroup}</StatusBadge>
              </div>
            </div>
          </div>
          <CTA variant="outline" size="sm">
            <Pencil className="size-4" /> Edit
          </CTA>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Body metrics */}
        <Card>
          <SectionHead title="Body Metrics" />
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <Stat icon={<Ruler className="size-4" />} label="Height" value={`${user.height} cm`} />
            <Stat icon={<Weight className="size-4" />} label="Weight" value={`${user.weight} kg`} />
            <Stat icon={<Droplet className="size-4" />} label="Blood Group" value={user.bloodGroup} />
            <Stat icon={<User className="size-4" />} label="Age" value={`${user.age} years`} />
          </dl>
        </Card>

        {/* Medical */}
        <Card>
          <SectionHead title="Medical Profile" />
          <div className="mt-4 space-y-4">
            <ListBlock
              icon={<Stethoscope className="size-4" />}
              label="Primary Physician"
              items={[user.physician]}
            />
            <ListBlock icon={<AlertTriangle className="size-4" />} label="Allergies" items={user.allergies} tone="warning" />
            <ListBlock icon={<ShieldCheck className="size-4" />} label="Conditions" items={user.conditions} tone="info" />
          </div>
        </Card>
      </div>

      {/* Preferences */}
      <Card>
        <SectionHead title="Preferences" />
        <div className="mt-2 divide-y divide-border">
          <Toggle
            icon={<Bell className="size-4" />}
            title="Health Notifications"
            description="Alerts about vitals trends and predictions"
            checked={notifications}
            onChange={setNotifications}
          />
          <Toggle
            icon={<Moon className="size-4" />}
            title="Medication Reminders"
            description="Daily reminders for your prescriptions"
            checked={reminders}
            onChange={setReminders}
          />
          <Toggle
            icon={<ShieldCheck className="size-4" />}
            title="Contribute to Research"
            description="Share anonymized data to improve models"
            checked={research}
            onChange={setResearch}
          />
        </div>
      </Card>

      <div className="flex justify-end">
        <CTA variant="outline" href="/login">
          <LogOut className="size-4" /> Sign Out
        </CTA>
      </div>
    </div>
  )
}

function SectionHead({ title }: { title: string }) {
  return <h3 className="text-lg font-semibold text-foreground">{title}</h3>
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-subtle p-4">
      <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-text-light">
        <span className="text-sage">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1 text-lg font-semibold text-foreground">{value}</dd>
    </div>
  )
}

function ListBlock({
  icon,
  label,
  items,
  tone = "normal",
}: {
  icon: React.ReactNode
  label: string
  items: string[]
  tone?: string
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-text-light">
        <span className="text-sage">{icon}</span>
        {label}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((i) => (
          <StatusBadge key={i} status={tone}>
            {i}
          </StatusBadge>
        ))}
      </div>
    </div>
  )
}

function Toggle({
  icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: React.ReactNode
  title: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 items-center justify-center rounded-xl bg-sage-tint text-accent-foreground">
          {icon}
        </span>
        <div>
          <p className="font-medium text-foreground">{title}</p>
          <p className="text-sm text-text-muted">{description}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-sage" : "bg-border"
        }`}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-card shadow-soft-sm transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  )
}
