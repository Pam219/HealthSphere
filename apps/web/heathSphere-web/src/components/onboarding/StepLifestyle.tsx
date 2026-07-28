import React from 'react';
import { Flame, Utensils, Cigarette, Wine, Check } from 'lucide-react';

interface StepLifestyleProps {
  formData: {
    activity_level: string;
    diet_type: string;
    smoker: boolean;
    alcohol_consumption: string;
  };
  onChange: (field: string, value: any) => void;
}

export const StepLifestyle: React.FC<StepLifestyleProps> = ({ formData, onChange }) => {
  const activityLevels = [
    { id: 'sedentary', label: 'Sedentary', desc: 'Little to no exercise / desk job' },
    { id: 'lightly_active', label: 'Lightly Active', desc: 'Light exercise 1-3 days/week' },
    { id: 'moderately_active', label: 'Moderately Active', desc: 'Moderate exercise 3-5 days/week' },
    { id: 'very_active', label: 'Very Active', desc: 'Hard exercise 6-7 days/week' },
  ];

  const dietTypes = [
    { id: 'omnivore', label: 'Omnivore', desc: 'Meats, plants & dairy' },
    { id: 'vegetarian', label: 'Vegetarian', desc: 'Plant-based with dairy/eggs' },
    { id: 'vegan', label: 'Vegan', desc: 'Strictly plant-based' },
    { id: 'keto', label: 'Keto / Low-Carb', desc: 'High fat, low carb' },
    { id: 'pescatarian', label: 'Pescatarian', desc: 'Fish & plant-based' },
  ];

  const alcoholOptions = [
    { id: 'never', label: 'Never' },
    { id: 'occasional', label: 'Occasional (1-2 drinks/week)' },
    { id: 'moderate', label: 'Moderate (3-7 drinks/week)' },
    { id: 'frequent', label: 'Frequent (8+ drinks/week)' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h3 className="text-xl font-bold text-white font-heading flex items-center gap-2 mb-1">
          <Flame className="w-5 h-5 text-orange-400" /> Lifestyle & Daily Habits
        </h3>
        <p className="text-sm text-gray-400">
          Tell us about your fitness activity, dietary choices, and habits.
        </p>
      </div>

      {/* Activity Level Selection */}
      <div>
        <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
          Activity Level
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {activityLevels.map((act) => {
            const isSelected = formData.activity_level === act.id;
            return (
              <div
                key={act.id}
                onClick={() => onChange('activity_level', act.id)}
                className={`selection-card ${isSelected ? 'selected' : ''}`}
              >
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                  isSelected ? 'border-cyan-400 bg-cyan-500 text-black' : 'border-gray-600'
                }`}>
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{act.label}</div>
                  <div className="text-xs text-gray-400">{act.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Diet Type Selection */}
      <div>
        <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Utensils className="w-4 h-4 text-emerald-400" /> Primary Diet Type
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {dietTypes.map((diet) => {
            const isSelected = formData.diet_type === diet.id;
            return (
              <button
                key={diet.id}
                type="button"
                onClick={() => onChange('diet_type', diet.id)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/10'
                    : 'bg-gray-900/40 border-white/10 text-gray-300 hover:border-white/20'
                }`}
              >
                <div className="text-sm font-semibold">{diet.label}</div>
                <div className="text-[11px] text-gray-400 truncate">{diet.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Smoker Switch & Alcohol Consumption */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        {/* Tobacco / Smoking toggle */}
        <div className="p-4 rounded-xl bg-gray-900/40 border border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cigarette className="w-5 h-5 text-gray-400" />
            <div>
              <div className="text-sm font-semibold text-white">Tobacco Use</div>
              <div className="text-xs text-gray-400">Do you smoke or use vape?</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange('smoker', !formData.smoker)}
            className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
              formData.smoker ? 'bg-amber-500' : 'bg-gray-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                formData.smoker ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Alcohol intake */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Wine className="w-4 h-4 text-purple-400" /> Alcohol Intake
          </label>
          <select
            value={formData.alcohol_consumption}
            onChange={(e) => onChange('alcohol_consumption', e.target.value)}
            className="glass-input glass-select"
          >
            {alcoholOptions.map((opt) => (
              <option key={opt.id} value={opt.id} className="bg-gray-900 text-white">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
