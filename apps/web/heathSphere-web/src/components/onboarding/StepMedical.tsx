import React, { useState } from 'react';
import { Phone, AlertTriangle, Stethoscope, Plus, Trash2, ShieldAlert } from 'lucide-react';
import type { AllergyItem, ChronicConditionItem } from '../../lib/api';

interface StepMedicalProps {
  formData: {
    emergency_contact: {
      contact_name: string;
      relationship: string;
      phone_number: string;
    };
    allergies: AllergyItem[];
    chronic_conditions: ChronicConditionItem[];
    medical_notes: string;
  };
  onChange: (field: string, value: any) => void;
}

export const StepMedical: React.FC<StepMedicalProps> = ({ formData, onChange }) => {
  // Local state for dynamic adding
  const [newAllergy, setNewAllergy] = useState('');
  const [allergySeverity, setAllergySeverity] = useState('mild');
  const [newCondition, setNewCondition] = useState('');

  const handleAddAllergy = () => {
    if (!newAllergy.trim()) return;
    const updated = [
      ...formData.allergies,
      { allergen_name: newAllergy.trim(), severity: allergySeverity, allergen_type: 'food' }
    ];
    onChange('allergies', updated);
    setNewAllergy('');
  };

  const handleRemoveAllergy = (index: number) => {
    const updated = formData.allergies.filter((_, i) => i !== index);
    onChange('allergies', updated);
  };

  const handleAddCondition = () => {
    if (!newCondition.trim()) return;
    const updated = [
      ...formData.chronic_conditions,
      { condition_name: newCondition.trim(), severity: 'moderate', status: 'active' }
    ];
    onChange('chronic_conditions', updated);
    setNewCondition('');
  };

  const handleRemoveCondition = (index: number) => {
    const updated = formData.chronic_conditions.filter((_, i) => i !== index);
    onChange('chronic_conditions', updated);
  };

  const handleEmergencyChange = (field: string, val: string) => {
    onChange('emergency_contact', {
      ...formData.emergency_contact,
      [field]: val,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h3 className="text-xl font-bold text-white font-heading flex items-center gap-2 mb-1">
          <ShieldAlert className="w-5 h-5 text-red-400" /> Emergency & Medical Background
        </h3>
        <p className="text-sm text-gray-400">
          Provide emergency contact information and known medical sensitivities or conditions.
        </p>
      </div>

      {/* Emergency Contact Card */}
      <div className="p-5 rounded-2xl bg-gray-900/60 border border-white/10 space-y-4">
        <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Phone className="w-4 h-4 text-cyan-400" /> Primary Emergency Contact
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-gray-400 uppercase mb-1">Contact Name</label>
            <input
              type="text"
              required
              value={formData.emergency_contact.contact_name}
              onChange={(e) => handleEmergencyChange('contact_name', e.target.value)}
              placeholder="Jane Doe"
              className="glass-input text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-gray-400 uppercase mb-1">Relationship</label>
            <input
              type="text"
              required
              value={formData.emergency_contact.relationship}
              onChange={(e) => handleEmergencyChange('relationship', e.target.value)}
              placeholder="Spouse / Parent / Sibling"
              className="glass-input text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-gray-400 uppercase mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={formData.emergency_contact.phone_number}
              onChange={(e) => handleEmergencyChange('phone_number', e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="glass-input text-sm"
            />
          </div>
        </div>
      </div>

      {/* Allergies Builder */}
      <div>
        <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" /> Known Allergies
        </label>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newAllergy}
            onChange={(e) => setNewAllergy(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAllergy())}
            placeholder="e.g. Penicillin, Peanuts, Latex"
            className="glass-input flex-1 text-sm"
          />
          <select
            value={allergySeverity}
            onChange={(e) => setAllergySeverity(e.target.value)}
            className="glass-input glass-select w-32 text-sm"
          >
            <option value="mild" className="bg-gray-900">Mild</option>
            <option value="moderate" className="bg-gray-900">Moderate</option>
            <option value="severe" className="bg-gray-900">Severe</option>
          </select>
          <button
            type="button"
            onClick={handleAddAllergy}
            className="btn-secondary px-3 py-2 shrink-0"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
        {formData.allergies.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {formData.allergies.map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium"
              >
                <span>{item.allergen_name} ({item.severity})</span>
                <button
                  type="button"
                  onClick={() => handleRemoveAllergy(idx)}
                  className="hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500 italic">No allergies added yet.</p>
        )}
      </div>

      {/* Chronic Conditions Builder */}
      <div>
        <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Stethoscope className="w-4 h-4 text-purple-400" /> Chronic Medical Conditions
        </label>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newCondition}
            onChange={(e) => setNewCondition(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCondition())}
            placeholder="e.g. Asthma, Type 2 Diabetes, Hypertension"
            className="glass-input flex-1 text-sm"
          />
          <button
            type="button"
            onClick={handleAddCondition}
            className="btn-secondary px-3 py-2 shrink-0"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
        {formData.chronic_conditions.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {formData.chronic_conditions.map((cond, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-medium"
              >
                <span>{cond.condition_name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveCondition(idx)}
                  className="hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500 italic">No chronic conditions listed.</p>
        )}
      </div>

      {/* Additional Notes */}
      <div>
        <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
          Additional Medical Notes (Optional)
        </label>
        <textarea
          rows={3}
          value={formData.medical_notes}
          onChange={(e) => onChange('medical_notes', e.target.value)}
          placeholder="Any past surgeries, ongoing medications, or specific dietary restrictions..."
          className="glass-input text-sm resize-none"
        />
      </div>
    </div>
  );
};
