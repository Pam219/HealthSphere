import React from 'react';
import { User, Ruler, Weight, Droplets } from 'lucide-react';

interface StepBiometricsProps {
  formData: {
    full_name: string;
    height_cm: number | '';
    weight_kg: number | '';
    blood_group: string;
  };
  onChange: (field: string, value: any) => void;
}

export const StepBiometrics: React.FC<StepBiometricsProps> = ({ formData, onChange }) => {
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown'];

  // Calculate BMI and category dynamically
  const calculateBMI = () => {
    if (formData.height_cm && formData.weight_kg && formData.height_cm > 0) {
      const heightM = formData.height_cm / 100;
      const bmi = (formData.weight_kg / (heightM * heightM)).toFixed(1);
      const bmiNum = parseFloat(bmi);

      let category = 'Normal';
      let badgeClass = 'badge-emerald';

      if (bmiNum < 18.5) {
        category = 'Underweight';
        badgeClass = 'badge-amber';
      } else if (bmiNum >= 18.5 && bmiNum <= 24.9) {
        category = 'Optimal Range';
        badgeClass = 'badge-emerald';
      } else if (bmiNum >= 25 && bmiNum <= 29.9) {
        category = 'Overweight';
        badgeClass = 'badge-cyan';
      } else {
        category = 'Obese';
        badgeClass = 'badge-purple';
      }

      return { bmi, category, badgeClass };
    }
    return null;
  };

  const bmiInfo = calculateBMI();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h3 className="text-xl font-bold text-white font-heading flex items-center gap-2 mb-1">
          <User className="w-5 h-5 text-cyan-400" /> Personal & Biometric Profile
        </h3>
        <p className="text-sm text-gray-400">
          Enter your basic physical measurements to calculate baseline health metrics.
        </p>
      </div>

      {/* Full Name */}
      <div>
        <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
          Full Name
        </label>
        <div className="relative">
          <User className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={formData.full_name}
            onChange={(e) => onChange('full_name', e.target.value)}
            placeholder="John Doe"
            className="glass-input pl-11"
          />
        </div>
      </div>

      {/* Height & Weight Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
            Height (cm)
          </label>
          <div className="relative">
            <Ruler className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
            <input
              type="number"
              min="50"
              max="250"
              value={formData.height_cm}
              onChange={(e) => onChange('height_cm', e.target.value ? Number(e.target.value) : '')}
              placeholder="e.g. 175"
              className="glass-input pl-11"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
            Weight (kg)
          </label>
          <div className="relative">
            <Weight className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
            <input
              type="number"
              min="20"
              max="300"
              value={formData.weight_kg}
              onChange={(e) => onChange('weight_kg', e.target.value ? Number(e.target.value) : '')}
              placeholder="e.g. 70"
              className="glass-input pl-11"
            />
          </div>
        </div>
      </div>

      {/* Dynamic BMI Calculation Preview Card */}
      {bmiInfo && (
        <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-lg">
              {bmiInfo.bmi}
            </div>
            <div>
              <div className="text-xs text-gray-400 font-medium">Calculated Body Mass Index</div>
              <div className="text-sm font-semibold text-white">BMI Score: {bmiInfo.bmi} kg/m²</div>
            </div>
          </div>
          <span className={`badge ${bmiInfo.badgeClass}`}>
            {bmiInfo.category}
          </span>
        </div>
      )}

      {/* Blood Group Selector Pills */}
      <div>
        <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Droplets className="w-4 h-4 text-red-400" /> Blood Group
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {bloodGroups.map((bg) => (
            <button
              key={bg}
              type="button"
              onClick={() => onChange('blood_group', bg)}
              className={`p-3 rounded-xl border text-sm font-semibold transition-all ${
                formData.blood_group === bg
                  ? 'bg-red-500/20 border-red-500 text-red-300 shadow-lg shadow-red-500/20'
                  : 'bg-gray-900/40 border-white/10 text-gray-400 hover:border-white/20 hover:text-white'
              }`}
            >
              {bg.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
