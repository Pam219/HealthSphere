"use client"

import { QRCodeSVG } from "qrcode.react"
import { Phone, Droplet, HeartPulse, Pill, AlertTriangle, User, Share2, Download, ShieldAlert } from "lucide-react"
import { user } from "@/lib/mock-data"
import { Card, CTA } from "@/components/hs/ui"

export default function EmergencyPage() {
  const qrPayload = [
    `HealthSphere Emergency Card`,
    `Name: ${user.name}`,
    `Blood Group: ${user.bloodGroup}`,
    `Allergies: ${user.allergies.join(", ")}`,
    `Conditions: ${user.conditions.join(", ")}`,
    `Emergency Contact: ${user.emergencyContact.name} (${user.emergencyContact.relation}) ${user.emergencyContact.phone}`,
  ].join("\n")

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Emergency Card</h1>
        <p className="text-text-muted">
          Critical health information for first responders. Show or share the QR code in an emergency.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* The card */}
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between gap-3 bg-destructive px-6 py-4 text-destructive-foreground">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="size-6" />
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.14em]">Medical Emergency</p>
                <p className="text-xs opacity-80">Scan or read the details below</p>
              </div>
            </div>
            <span className="rounded-full bg-background/20 px-3 py-1 text-xs font-medium">HealthSphere</span>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr]">
            <div className="flex flex-col items-center gap-3">
              <div className="rounded-2xl border border-border bg-white p-3">
                <QRCodeSVG value={qrPayload} size={148} fgColor="#2d2724" bgColor="#ffffff" level="M" />
              </div>
              <p className="text-xs text-text-light">Scan for full profile</p>
            </div>

            <div className="space-y-4">
              <InfoRow icon={<User className="size-4" />} label="Name" value={user.name} />
              <InfoRow
                icon={<Droplet className="size-4" />}
                label="Blood Group"
                value={user.bloodGroup}
                emphasis
              />
              <InfoRow
                icon={<AlertTriangle className="size-4" />}
                label="Allergies"
                value={user.allergies.join(", ")}
              />
              <InfoRow
                icon={<HeartPulse className="size-4" />}
                label="Conditions"
                value={user.conditions.join(", ")}
              />
              <InfoRow icon={<Pill className="size-4" />} label="Medications" value={user.medications.join(", ")} />
            </div>
          </div>

          <div className="border-t border-border bg-subtle px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-text-light">Emergency Contact</p>
                <p className="mt-0.5 font-semibold text-foreground">
                  {user.emergencyContact.name}{" "}
                  <span className="font-normal text-text-muted">({user.emergencyContact.relation})</span>
                </p>
              </div>
              <CTA variant="secondary" href={`tel:${user.emergencyContact.phone.replace(/[\s()-]/g, "")}`}>
                <Phone className="size-4" /> {user.emergencyContact.phone}
              </CTA>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-foreground">Quick Actions</h3>
            <p className="mt-1 text-sm text-text-muted">Keep this card accessible on your lock screen.</p>
            <div className="mt-4 flex flex-col gap-2.5">
              <CTA className="w-full">
                <Share2 className="size-4" /> Share Card
              </CTA>
              <CTA variant="outline" className="w-full">
                <Download className="size-4" /> Save to Device
              </CTA>
              <CTA variant="secondary" className="w-full" href="tel:911">
                <Phone className="size-4" /> Call Emergency Services
              </CTA>
            </div>
          </Card>

          <Card className="bg-terracotta-tint">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-terracotta" />
              <p className="text-sm leading-relaxed text-foreground">
                In a life-threatening emergency, always call your local emergency number first. This card assists
                responders but does not replace professional care.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function InfoRow({
  icon,
  label,
  value,
  emphasis,
}: {
  icon: React.ReactNode
  label: string
  value: string
  emphasis?: boolean
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-sage-tint text-accent-foreground">
        {icon}
      </span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-text-light">{label}</p>
        <p className={`mt-0.5 ${emphasis ? "text-lg font-semibold text-destructive" : "text-foreground"}`}>
          {value}
        </p>
      </div>
    </div>
  )
}
