"use client"

import { useMemo, useState } from "react"
import { Pill as PillIcon, Search, AlertTriangle, Info, ShieldCheck, X } from "lucide-react"
import { medicines } from "@/lib/mock-data"
import { Card, StatusBadge, Disclaimer } from "@/components/hs/ui"

type Medicine = (typeof medicines)[number]

export default function MedicinesPage() {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Medicine | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return medicines
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.uses.toLowerCase().includes(q),
    )
  }, [query])

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Medicine Reference</h1>
        <p className="text-text-muted">Search medications for uses, dosage, and safety information.</p>
      </header>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-text-light" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, brand, or use..."
          className="w-full rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-sage"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => (
          <button key={m.name} onClick={() => setSelected(m)} className="group text-left">
            <Card className="h-full hover:shadow-soft-md">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sage-tint text-accent-foreground">
                  <PillIcon className="size-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold leading-tight text-foreground">{m.name}</h3>
                  <p className="text-sm text-text-muted">{m.brand}</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-text-muted">{m.uses}</p>
              <p className="mt-3 text-xs font-medium text-sage opacity-0 transition-opacity group-hover:opacity-100">
                View details
              </p>
            </Card>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <Card className="py-16 text-center">
          <p className="text-text-muted">No medicines match &quot;{query}&quot;.</p>
        </Card>
      )}

      <Disclaimer />

      {selected && <MedicineModal medicine={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function MedicineModal({ medicine, onClose }: { medicine: Medicine; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-border bg-card p-6 shadow-soft-md sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-sage-tint text-accent-foreground">
              <PillIcon className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-foreground">{medicine.name}</h2>
              <p className="text-sm text-text-muted">
                {medicine.brand} &middot; {medicine.manufacturer}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-subtle hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <section>
            <SectionLabel icon={<Info className="size-4" />} label="Uses" />
            <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{medicine.uses}</p>
          </section>

          <section>
            <SectionLabel icon={<ShieldCheck className="size-4" />} label="Dosage" />
            <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{medicine.dosage}</p>
          </section>

          <section>
            <SectionLabel icon={<AlertTriangle className="size-4" />} label="Side Effects" />
            <div className="mt-2 flex flex-wrap gap-2">
              {medicine.sideEffects.map((s) => (
                <StatusBadge key={s} status="warning">
                  {s}
                </StatusBadge>
              ))}
            </div>
          </section>

          <section>
            <SectionLabel icon={<Info className="size-4" />} label="Precautions" />
            <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{medicine.precautions}</p>
          </section>

          <Disclaimer />
        </div>
      </div>
    </div>
  )
}

function SectionLabel({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
      <span className="text-sage">{icon}</span>
      {label}
    </div>
  )
}
