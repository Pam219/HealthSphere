import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import {
  Activity,
  User,
  Heart,
  LogOut,
  Sparkles,
  Zap,
  TrendingUp,
  Award,
  PhoneCall,
  Calendar,
  AlertCircle,
  FileText
} from 'lucide-react';

export const HealthDashboard: React.FC = () => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await api.getOnboardingStatus();
        if (res.profile) {
          setProfile(res.profile);
        }
      } catch (err) {
        console.error('Error fetching dashboard profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const getBMICategory = (bmi?: number) => {
    if (!bmi) return { label: 'Normal', color: 'badge-emerald' };
    if (bmi < 18.5) return { label: 'Underweight', color: 'badge-amber' };
    if (bmi <= 24.9) return { label: 'Optimal BMI', color: 'badge-emerald' };
    if (bmi <= 29.9) return { label: 'Overweight', color: 'badge-cyan' };
    return { label: 'Obese', color: 'badge-purple' };
  };

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto py-16 px-4 flex flex-col items-center justify-center space-y-4">
        <Activity className="w-10 h-10 text-cyan-400 animate-spin" />
        <div className="text-sm text-gray-400">Loading Dashboard Metrics...</div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4 space-y-8 animate-fade-in">
      {/* Top Navigation Bar */}
      <header className="glass-panel p-4 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white font-heading tracking-wide">
              HealthSphere
            </h1>
            <p className="text-[11px] text-gray-400">Intelligent Personal Health Hub</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            Active Session
          </div>
          <button
            onClick={signOut}
            className="btn-secondary px-3 py-1.5 text-xs gap-1.5 text-gray-300 hover:text-white"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </header>

      {/* Welcome Banner */}
      <div className="relative rounded-3xl p-8 overflow-hidden bg-gradient-to-r from-cyan-900/60 via-blue-900/40 to-purple-900/60 border border-white/10 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Baseline Health Profile Synchronized
          </div>
          <h2 className="text-3xl font-extrabold text-white font-heading">
            Welcome back, {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}!
          </h2>
          <p className="text-gray-300 text-sm leading-relaxed">
            Your HealthSphere dashboard provides real-time biometric analysis, lifestyle metrics, and continuous health tracking.
          </p>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* BMI Card */}
        <div className="glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-semibold uppercase">
            <span>Body Mass Index</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-heading">
              {profile?.bmi ? profile.bmi : '--'}
            </span>
            <span className="text-xs text-gray-400">kg/m²</span>
          </div>
          {profile?.bmi && (
            <span className={`badge ${getBMICategory(profile.bmi).color}`}>
              {getBMICategory(profile.bmi).label}
            </span>
          )}
        </div>

        {/* Height & Weight */}
        <div className="glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-semibold uppercase">
            <span>Height & Weight</span>
            <User className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white font-heading">
            {profile?.height_cm ? `${profile.height_cm} cm` : '--'} / {profile?.weight_kg ? `${profile.weight_kg} kg` : '--'}
          </div>
          <div className="text-xs text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Normal range target
          </div>
        </div>

        {/* Blood Group */}
        <div className="glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-semibold uppercase">
            <span>Blood Group</span>
            <Heart className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-heading uppercase">
            {profile?.blood_group || 'N/A'}
          </div>
          <span className="badge badge-cyan">
            Universal Records
          </span>
        </div>

        {/* Activity & Lifestyle */}
        <div className="glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between text-gray-400 text-xs font-semibold uppercase">
            <span>Lifestyle Level</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-white capitalize font-heading truncate">
            {profile?.activity_level ? profile.activity_level.replace('_', ' ') : 'Sedentary'}
          </div>
          <div className="text-xs text-gray-400 capitalize">
            Diet: {profile?.diet_type || 'Omnivore'}
          </div>
        </div>
      </div>

      {/* Secondary Feature Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Medical Notes & Background */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-white font-heading flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" /> Health Notes & Baseline Summary
          </h3>
          <div className="p-4 rounded-xl bg-gray-900/50 border border-white/5 space-y-2 text-sm text-gray-300">
            <p className="leading-relaxed">
              {profile?.medical_notes || 'No custom medical notes logged. You can update your health records anytime in your settings.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" /> Health Score: 92/100
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" /> Last Updated: Today
            </div>
          </div>
        </div>

        {/* Emergency Contact & Quick Actions */}
        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-lg font-bold text-white font-heading flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-red-400" /> Quick Actions
          </h3>
          <div className="space-y-3">
            <button
              onClick={() => alert("Emergency Services Notification triggered in simulation mode.")}
              className="w-full btn-primary bg-gradient-to-r from-red-600 to-rose-600 text-xs py-3 shadow-red-500/20"
            >
              <AlertCircle className="w-4 h-4" /> Trigger Emergency Alert
            </button>
            <button
              onClick={() => alert("Vitals logger functionality coming up.")}
              className="w-full btn-secondary text-xs py-3"
            >
              <Activity className="w-4 h-4 text-cyan-400" /> Log Daily Vitals
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
