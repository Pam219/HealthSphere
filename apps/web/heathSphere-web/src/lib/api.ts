const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export interface HealthProfileData {
  blood_group?: string;
  height_cm?: number;
  weight_kg?: number;
  activity_level?: string;
  diet_type?: string;
  smoker?: boolean;
  alcohol_consumption?: string;
  medical_notes?: string;
}

export interface EmergencyContactData {
  contact_name: string;
  relationship: string;
  phone_number: string;
  alternate_phone?: string;
  is_primary?: boolean;
}

export interface AllergyItem {
  allergen_name: string;
  allergen_type?: string;
  severity?: string;
}

export interface ChronicConditionItem {
  condition_name: string;
  severity?: string;
  status?: string;
}

export interface OnboardingCompleteRequest {
  full_name?: string;
  health_profile: HealthProfileData;
  emergency_contact?: EmergencyContactData;
  allergies?: AllergyItem[];
  chronic_conditions?: ChronicConditionItem[];
}

export interface OnboardingStatusResponse {
  is_onboarded: boolean;
  user_id: string;
  profile?: any;
}

async function fetchWithAuth(endpoint: string, options: RequestInit = {}): Promise<any> {
  // Get active session from localStorage or session state directly
  // We can retrieve the access token from supabase.auth
  const sessionString = localStorage.getItem(`sb-${import.meta.env.VITE_SUPABASE_PROJECT_ID || 'local'}-auth-token`);
  let token = '';
  
  if (sessionString) {
    try {
      const sessionObj = JSON.parse(sessionString);
      token = sessionObj?.access_token || '';
    } catch (e) {
      console.error('Error parsing session token:', e);
    }
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errText = await response.text();
    let errMsg = `Request failed with status ${response.status}`;
    try {
      const parsedErr = JSON.parse(errText);
      errMsg = parsedErr.detail || errMsg;
    } catch {
      if (errText) errMsg = errText;
    }
    throw new Error(errMsg);
  }

  return response.json();
}

export const api = {
  async getOnboardingStatus(): Promise<OnboardingStatusResponse> {
    return fetchWithAuth('/onboarding/status');
  },

  async completeOnboarding(payload: OnboardingCompleteRequest): Promise<{ status: string; message: string; is_onboarded: boolean }> {
    return fetchWithAuth('/onboarding/complete', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
};
