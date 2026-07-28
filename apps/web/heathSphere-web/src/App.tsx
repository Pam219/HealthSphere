import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';
import { HealthDashboard } from './components/dashboard/HealthDashboard';
import { Activity } from 'lucide-react';

const MainContent: React.FC = () => {
  const { session, loading, isOnboarded } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);

  // 1. Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center animate-bounce shadow-xl shadow-cyan-500/20">
          <Activity className="w-8 h-8" />
        </div>
        <div className="text-gray-400 text-sm font-medium animate-pulse">
          Connecting to HealthSphere Vault...
        </div>
      </div>
    );
  }

  // 2. Unauthenticated State (LoginForm / RegisterForm)
  if (!session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        {isRegistering ? (
          <RegisterForm onToggleForm={() => setIsRegistering(false)} />
        ) : (
          <LoginForm onToggleForm={() => setIsRegistering(true)} />
        )}
      </div>
    );
  }

  // 3. Authenticated but Needs Health Onboarding
  if (!isOnboarded) {
    return (
      <div className="min-h-screen flex flex-col justify-center">
        <OnboardingWizard />
      </div>
    );
  }

  // 4. Authenticated & Health Onboarding Complete -> Main Dashboard
  return (
    <div className="min-h-screen">
      <HealthDashboard />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}