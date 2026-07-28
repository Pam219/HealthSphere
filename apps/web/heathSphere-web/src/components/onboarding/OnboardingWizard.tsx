import React, { useState } from 'react';
import { StepBiometrics } from './StepBiometrics';
import { StepLifestyle } from './StepLifestyle';
import { StepMedical } from './StepMedical';
import { api } from '../../lib/api';
import type { AllergyItem, ChronicConditionItem } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Activity, ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';

export const OnboardingWizard: React.FC = () => {
  const { checkOnboarding, user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    full_name: user?.user_metadata?.full_name || '',
    height_cm: '' as number | '',
    weight_kg: '' as number | '',
    blood_group: 'unknown',
    activity_level: 'sedentary',
    diet_type: 'omnivore',
    smoker: false,
    alcohol_consumption: 'never',
    emergency_contact: {
      contact_name: '',
      relationship: '',
      phone_number: '',
    },
    allergies: [] as AllergyItem[],
    chronic_conditions: [] as ChronicConditionItem[],
    medical_notes: '',
  });

  const handleFieldChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const isStep1Valid = () => {
    return formData.height_cm !== '' && formData.weight_kg !== '' && Number(formData.height_cm) > 0 && Number(formData.weight_kg) > 0;
  };

  const isStep2Valid = () => {
    return !!formData.activity_level && !!formData.diet_type;
  };

  const isStep3Valid = () => {
    if (formData.emergency_contact.contact_name || formData.emergency_contact.phone_number) {
      return !!formData.emergency_contact.contact_name && !!formData.emergency_contact.phone_number;
    }
    return true;
  };

  const handleNext = () => {
    setError(null);
    if (currentStep === 1 && !isStep1Valid()) {
      setError('Please enter valid Height (cm) and Weight (kg) measurements before proceeding.');
      return;
    }
    if (currentStep === 2 && !isStep2Valid()) {
      setError('Please select your activity level and diet preferences.');
      return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isStep3Valid()) {
      setError('Please fill in both Contact Name and Phone Number for Emergency Contact, or leave both blank.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        full_name: formData.full_name,
        health_profile: {
          height_cm: Number(formData.height_cm),
          weight_kg: Number(formData.weight_kg),
          blood_group: formData.blood_group,
          activity_level: formData.activity_level,
          diet_type: formData.diet_type,
          smoker: formData.smoker,
          alcohol_consumption: formData.alcohol_consumption,
          medical_notes: formData.medical_notes,
        },
        ...(formData.emergency_contact.contact_name ? { emergency_contact: formData.emergency_contact } : {}),
        allergies: formData.allergies,
        chronic_conditions: formData.chronic_conditions,
      };

      const res = await api.completeOnboarding(payload);
      if (res.is_onboarded) {
        await checkOnboarding();
      }
    } catch (err: any) {
      console.error('Onboarding submission failed:', err);
      setError(err.message || 'Failed to complete onboarding. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-8 px-4">
      <div className="glass-panel p-6 sm:p-10 relative overflow-hidden">
        {/* Header Branding */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-8 border-b border-white/10 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-white font-heading">
                Health Onboarding
              </h2>
              <p className="text-xs text-gray-400">Step {currentStep} of 3 • Health Profile Baseline Setup</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-emerald-300 font-medium">HIPAA Compliant Vault</span>
          </div>
        </div>

        {/* Stepper Progress Bar */}
        <div className="flex items-center justify-between mb-10 relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-800 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-cyan-500 to-emerald-400 -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: currentStep === 1 ? '0%' : currentStep === 2 ? '50%' : '100%' }}
          />

          {/* Step 1 Pill */}
          <div className="relative z-10 flex flex-col items-center gap-1.5">
            <div className={`step-indicator ${currentStep === 1 ? 'active' : currentStep > 1 ? 'completed' : ''}`}>
              {currentStep > 1 ? <CheckCircle2 className="w-5 h-5" /> : '1'}
            </div>
            <span className="text-[11px] font-semibold text-gray-300">Biometrics</span>
          </div>

          {/* Step 2 Pill */}
          <div className="relative z-10 flex flex-col items-center gap-1.5">
            <div className={`step-indicator ${currentStep === 2 ? 'active' : currentStep > 2 ? 'completed' : ''}`}>
              {currentStep > 2 ? <CheckCircle2 className="w-5 h-5" /> : '2'}
            </div>
            <span className="text-[11px] font-semibold text-gray-300">Lifestyle</span>
          </div>

          {/* Step 3 Pill */}
          <div className="relative z-10 flex flex-col items-center gap-1.5">
            <div className={`step-indicator ${currentStep === 3 ? 'active' : ''}`}>
              3
            </div>
            <span className="text-[11px] font-semibold text-gray-300">Medical</span>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Step Views */}
        <form onSubmit={handleSubmit}>
          {currentStep === 1 && (
            <StepBiometrics formData={formData} onChange={handleFieldChange} />
          )}

          {currentStep === 2 && (
            <StepLifestyle formData={formData} onChange={handleFieldChange} />
          )}

          {currentStep === 3 && (
            <StepMedical formData={formData} onChange={handleFieldChange} />
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-10 pt-6 border-t border-white/10">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="btn-secondary"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>
            ) : (
              <div />
            )}

            {currentStep < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn-primary"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="btn-primary bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 shadow-emerald-500/30"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Finalizing Profile...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Complete Health Setup <CheckCircle2 className="w-4 h-4" />
                  </span>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
