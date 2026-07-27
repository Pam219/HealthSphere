// Shared TypeScript interfaces and types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'patient' | 'doctor' | 'admin';
}

export interface PredictionResult {
  modelName: string;
  score: number;
  riskLevel: 'low' | 'moderate' | 'high';
  timestamp: string;
}
