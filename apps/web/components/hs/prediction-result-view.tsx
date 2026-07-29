'use client'

import { useState } from 'react'
import { AlertTriangle, ShieldAlert, CheckCircle2, Save, BookmarkCheck, ArrowRight, UserCheck, Stethoscope, HelpCircle, AlertCircle } from 'lucide-react'
import { Card, CTA, StatusBadge, Disclaimer } from '@/components/hs/ui'

export interface DiagnosisItem {
  condition_name: str
  icd10_code?: string
  confidence_pct: number
  severity: 'mild' | 'moderate' | 'severe' | 'critical'
  clinical_rationale: string
}

export interface FeatureImpact {
  feature_name: string
  impact: 'positive' | 'negative'
  significance: string
}

export interface AssessmentResponseData {
  id?: string
  emergency_flag: boolean
  urgency_level: 'emergency' | 'urgent' | 'routine' | 'self_care'
  primary_diagnoses: DiagnosisItem[]
  key_factors: FeatureImpact[]
  recommended_specialist: string
  follow_up_questions: string[]
  patient_summary: string
  precautions: string[]
}

interface PredictionResultViewProps {
  data: AssessmentResponseData
  onClose: () => void
}

export function PredictionResultView({ data, onClose }: PredictionResultViewProps) {
  const [saved, setSaved] = useState(false)

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'emergency':
        return <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-600 border border-rose-500/20"><ShieldAlert className="size-3.5" /> Emergency Triage</span>
      case 'urgent':
        return <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 border border-amber-500/20"><AlertTriangle className="size-3.5" /> Urgent Care Consult</span>
      case 'routine':
        return <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 border border-blue-500/20"><Stethoscope className="size-3.5" /> Routine Doctor Visit</span>
      case 'self_care':
      default:
        return <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 border border-emerald-500/20"><CheckCircle2 className="size-3.5" /> Self-Care & Monitoring</span>
    }
  }

  const getSeverityBadgeClass = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-rose-100 text-rose-800 border-rose-200'
      case 'severe':
        return 'bg-amber-100 text-amber-800 border-amber-200'
      case 'moderate':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  return (
    <div className="space-y-5 p-6">
      {/* Emergency Alert Banner */}
      {data.emergency_flag && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-900 shadow-sm animate-pulse">
          <div className="flex items-start gap-3">
            <ShieldAlert className="size-6 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-rose-700">Immediate Medical Attention Required</h4>
              <p className="mt-1 text-xs text-rose-800/90 leading-relaxed">
                Emergency red flags detected in your symptoms. Please contact emergency medical services (911/112) or go to the nearest emergency room immediately.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Overview Card */}
      <Card className="bg-sage-tint/40 border-sage/20">
        <div className="flex items-center justify-between">
          {getUrgencyBadge(data.urgency_level)}
          {data.primary_diagnoses.length > 0 && (
            <span className="text-xs font-semibold text-sage">
              {data.primary_diagnoses[0].confidence_pct}% Match
            </span>
          )}
        </div>
        <h4 className="mt-3 text-xl font-bold tracking-tight">
          {data.primary_diagnoses[0]?.condition_name || 'Clinical Assessment Result'}
        </h4>
        {data.primary_diagnoses[0]?.icd10_code && (
          <span className="inline-block mt-1 text-xs font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
            ICD-10: {data.primary_diagnoses[0].icd10_code}
          </span>
        )}
      </Card>

      {/* Primary Diagnoses & Confidence Breakdown */}
      <Card>
        <h4 className="mb-3 font-semibold text-sm">Differential Diagnosis</h4>
        <div className="space-y-4">
          {data.primary_diagnoses.map((d, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{d.condition_name}</span>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getSeverityBadgeClass(d.severity)}`}>
                    {d.severity}
                  </span>
                </div>
                <span className="text-xs font-bold text-sage tabular-nums">{d.confidence_pct}%</span>
              </div>
              
              {/* Confidence Bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  className="h-full bg-sage transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(0, d.confidence_pct))}%` }}
                />
              </div>

              <p className="text-xs text-text-muted leading-relaxed mt-1">
                {d.clinical_rationale}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Key Symptom Factors (XAI / SHAP Replacement) */}
      {data.key_factors && data.key_factors.length > 0 && (
        <Card>
          <div className="flex items-center gap-1.5 mb-1">
            <AlertCircle className="size-4 text-sage" />
            <h4 className="font-semibold text-sm">Clinical Rationale & Driving Factors</h4>
          </div>
          <p className="mb-3 text-xs text-text-muted">
            Key symptoms and clinical parameters influencing this assessment.
          </p>
          <div className="space-y-2">
            {data.key_factors.map((f, i) => (
              <div key={i} className="flex items-start gap-2.5 rounded-lg border border-border/80 bg-subtle/50 p-2.5 text-xs">
                <span className={`mt-0.5 size-2 rounded-full shrink-0 ${f.impact === 'positive' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                <div>
                  <span className="font-medium text-foreground">{f.feature_name}: </span>
                  <span className="text-text-muted">{f.significance}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Recommended Specialist Card */}
      {data.recommended_specialist && (
        <Card className="bg-subtle/70">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sage-tint text-sage shrink-0">
              <UserCheck className="size-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Recommended Specialist</p>
              <h5 className="font-semibold text-sm text-foreground">{data.recommended_specialist}</h5>
            </div>
          </div>
        </Card>
      )}

      {/* Follow-up Clarifying Questions */}
      {data.follow_up_questions && data.follow_up_questions.length > 0 && (
        <Card>
          <div className="flex items-center gap-1.5 mb-2">
            <HelpCircle className="size-4 text-sage" />
            <h4 className="font-semibold text-sm">Questions to Ask Your Doctor</h4>
          </div>
          <ul className="space-y-1.5 text-xs text-text-muted list-disc list-inside">
            {data.follow_up_questions.map((q, i) => (
              <li key={i} className="leading-relaxed">{q}</li>
            ))}
          </ul>
        </Card>
      )}

      {/* Patient Summary & Precautions */}
      <Card>
        <h4 className="mb-2 font-semibold text-sm">AI Patient Summary</h4>
        <p className="text-xs leading-relaxed text-text-muted mb-4">{data.patient_summary}</p>
        
        {data.precautions && data.precautions.length > 0 && (
          <div className="rounded-xl border border-sage/20 bg-sage-tint/30 p-3.5 space-y-2">
            <h5 className="text-xs font-semibold text-accent-foreground">Recommended Next Steps & Precautions</h5>
            <ul className="space-y-1 text-xs text-text-muted list-disc list-inside">
              {data.precautions.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4">
          <Disclaimer />
        </div>
      </Card>

      {/* Action Buttons */}
      <CTA
        onClick={() => setSaved(true)}
        variant={saved ? 'outline' : 'primary'}
        size="lg"
        className="w-full"
      >
        {saved ? (
          <>
            <BookmarkCheck className="size-4" />
            Saved to Health Timeline
          </>
        ) : (
          <>
            <Save className="size-4" />
            Save to Health Timeline
          </>
        )}
      </CTA>
    </div>
  )
}
