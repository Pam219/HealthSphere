"use client"

import { useState } from "react"
import { MapPin, Phone, Clock, Navigation, Building2 } from "lucide-react"
import { hospitals } from "@/lib/mock-data"
import { Card, CTA, StatusBadge } from "@/components/hs/ui"

export default function HospitalsPage() {
  const [active, setActive] = useState(0)

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Nearby Hospitals</h1>
        <p className="text-text-muted">Emergency rooms and specialty clinics close to your location.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Map */}
        <Card className="relative overflow-hidden p-0">
          <div className="relative h-[420px] w-full bg-sage-tint/40">
            {/* stylized street grid */}
            <svg className="absolute inset-0 h-full w-full" aria-hidden>
              <defs>
                <pattern id="grid" width="52" height="52" patternUnits="userSpaceOnUse">
                  <path d="M 52 0 L 0 0 0 52" fill="none" stroke="var(--border)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              <path d="M0 210 H900" stroke="var(--sage)" strokeOpacity="0.25" strokeWidth="10" fill="none" />
              <path d="M360 0 V500" stroke="var(--sage)" strokeOpacity="0.25" strokeWidth="10" fill="none" />
              <path d="M0 90 L600 500" stroke="var(--terracotta)" strokeOpacity="0.15" strokeWidth="8" fill="none" />
            </svg>

            {/* your location */}
            <MapPinDot x={50} y={48} you />

            {/* hospital pins */}
            {hospitals.map((h, i) => (
              <button
                key={h.name}
                onClick={() => setActive(i)}
                className="group absolute -translate-x-1/2 -translate-y-full outline-none"
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
                aria-label={h.name}
              >
                <MapPin
                  className={`size-8 drop-shadow-sm transition-transform group-hover:scale-110 ${
                    active === i ? "fill-terracotta text-terracotta" : "fill-sage text-sage"
                  }`}
                />
                <span className="pointer-events-none absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap rounded-full bg-card px-2 py-0.5 text-[11px] font-medium text-foreground shadow-soft-sm opacity-0 transition-opacity group-hover:opacity-100">
                  {h.name}
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4 border-t border-border px-5 py-3 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-sage" /> Facility
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-terracotta" /> Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-status-info" /> You
            </span>
          </div>
        </Card>

        {/* List */}
        <div className="space-y-3">
          {hospitals.map((h, i) => (
            <button key={h.name} onClick={() => setActive(i)} className="w-full text-left">
              <Card
                className={`transition-all hover:shadow-soft-md ${
                  active === i ? "border-sage ring-1 ring-sage/40" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sage-tint text-accent-foreground">
                      <Building2 className="size-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold leading-tight text-foreground">{h.name}</h3>
                      <p className="mt-0.5 text-sm text-text-muted">{h.type}</p>
                    </div>
                  </div>
                  <StatusBadge status={h.type === "Emergency Room" ? "alert" : "info"}>
                    {h.type === "Emergency Room" ? "ER" : "Clinic"}
                  </StatusBadge>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Navigation className="size-3.5 text-sage" /> {h.distance}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-sage" /> {h.open}
                  </span>
                </div>

                <div className="mt-4 flex gap-2">
                  <CTA size="sm" href={`tel:${h.phone.replace(/\s/g, "")}`}>
                    <Phone className="size-4" /> Call
                  </CTA>
                  <CTA size="sm" variant="outline">
                    <Navigation className="size-4" /> Directions
                  </CTA>
                </div>
              </Card>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function MapPinDot({ x, y, you }: { x: number; y: number; you?: boolean }) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <span className="relative flex size-4">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-info opacity-60" />
        <span className="relative inline-flex size-4 rounded-full border-2 border-card bg-status-info" />
      </span>
      {you && (
        <span className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium text-status-info">
          You
        </span>
      )}
    </div>
  )
}
