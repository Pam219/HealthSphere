export const user = {
  name: 'Sarah Anderson',
  firstName: 'Sarah',
  email: 'sarah.anderson@example.com',
  age: 28,
  gender: 'Female',
  height: 168,
  weight: 62,
  bloodGroup: 'O+',
  physician: 'Dr. Meera Kapoor',
  allergies: ['Penicillin', 'Pollen'],
  conditions: ['Mild Asthma'],
  medications: ['Salbutamol Inhaler', 'Vitamin D3'],
  emergencyContact: {
    name: 'James Anderson',
    relation: 'Spouse',
    phone: '+1 (555) 214-8890',
  },
}

export const healthScore = 94

export const vitalTrends = {
  bloodPressure: [
    { label: 'Mon', systolic: 118, diastolic: 78 },
    { label: 'Tue', systolic: 121, diastolic: 80 },
    { label: 'Wed', systolic: 117, diastolic: 76 },
    { label: 'Thu', systolic: 120, diastolic: 79 },
    { label: 'Fri', systolic: 119, diastolic: 77 },
    { label: 'Sat', systolic: 116, diastolic: 75 },
    { label: 'Sun', systolic: 118, diastolic: 78 },
  ],
  bloodSugar: [
    { label: 'Mon', value: 92 },
    { label: 'Tue', value: 96 },
    { label: 'Wed', value: 89 },
    { label: 'Thu', value: 94 },
    { label: 'Fri', value: 91 },
    { label: 'Sat', value: 88 },
    { label: 'Sun', value: 90 },
  ],
  bmi: [
    { label: 'Jan', value: 22.4 },
    { label: 'Feb', value: 22.2 },
    { label: 'Mar', value: 22.1 },
    { label: 'Apr', value: 21.9 },
    { label: 'May', value: 21.8 },
    { label: 'Jun', value: 21.9 },
  ],
  heartRate: [
    { label: 'Mon', value: 72 },
    { label: 'Tue', value: 75 },
    { label: 'Wed', value: 70 },
    { label: 'Thu', value: 74 },
    { label: 'Fri', value: 71 },
    { label: 'Sat', value: 68 },
    { label: 'Sun', value: 72 },
  ],
}

export const metricCards = [
  { key: 'bp', label: 'Blood Pressure', value: '118/78', unit: 'mmHg', status: 'normal' as const, delta: '-2%' },
  { key: 'sugar', label: 'Blood Sugar', value: '90', unit: 'mg/dL', status: 'normal' as const, delta: '-1%' },
  { key: 'bmi', label: 'BMI', value: '21.9', unit: 'kg/m²', status: 'normal' as const, delta: '0%' },
  { key: 'hr', label: 'Heart Rate', value: '72', unit: 'bpm', status: 'normal' as const, delta: '+1%' },
  { key: 'spo2', label: 'SpO2', value: '98', unit: '%', status: 'normal' as const, delta: '0%' },
  { key: 'temp', label: 'Temperature', value: '36.6', unit: '°C', status: 'normal' as const, delta: '0%' },
]

export type Prediction = {
  id: string
  date: string
  title: string
  risk: 'low' | 'moderate' | 'high'
  confidence: number
  category: string
  symptoms: string[]
  candidates: { name: string; confidence: number }[]
  shap: { feature: string; value: number }[]
  summary: string
}

export const recentPredictions: Prediction[] = [
  {
    id: 'p-1042',
    date: '2026-07-24',
    title: 'Seasonal Influenza',
    risk: 'low',
    confidence: 82,
    category: 'Respiratory',
    symptoms: ['Fever', 'Fatigue', 'Body ache', 'Mild cough'],
    candidates: [
      { name: 'Seasonal Influenza', confidence: 82 },
      { name: 'Common Cold', confidence: 61 },
      { name: 'COVID-19', confidence: 34 },
      { name: 'Bronchitis', confidence: 22 },
    ],
    shap: [
      { feature: 'Fever (38.5°C)', value: 0.42 },
      { feature: 'Fatigue', value: 0.28 },
      { feature: 'Body ache', value: 0.19 },
      { feature: 'Heart Rate (72 bpm)', value: -0.18 },
      { feature: 'Age (28)', value: -0.05 },
    ],
    summary:
      'Your symptom pattern most closely resembles seasonal influenza. Rest, hydration, and monitoring your temperature are recommended. If fever persists beyond 3 days, consider consulting a physician.',
  },
  {
    id: 'p-1039',
    date: '2026-07-11',
    title: 'Tension Headache',
    risk: 'low',
    confidence: 76,
    category: 'Neurological',
    symptoms: ['Headache', 'Neck stiffness', 'Screen fatigue'],
    candidates: [
      { name: 'Tension Headache', confidence: 76 },
      { name: 'Migraine', confidence: 44 },
      { name: 'Dehydration', confidence: 31 },
    ],
    shap: [
      { feature: 'Screen time (9h)', value: 0.38 },
      { feature: 'Neck stiffness', value: 0.24 },
      { feature: 'Hydration (low)', value: 0.2 },
      { feature: 'Sleep (7h)', value: -0.12 },
    ],
    summary:
      'This looks like a tension headache, often linked to prolonged screen exposure and posture. Gentle stretching, hydration, and short screen breaks may help.',
  },
  {
    id: 'p-1031',
    date: '2026-06-28',
    title: 'Seasonal Allergy Flare',
    risk: 'moderate',
    confidence: 88,
    category: 'Immune',
    symptoms: ['Sneezing', 'Itchy eyes', 'Runny nose'],
    candidates: [
      { name: 'Allergic Rhinitis', confidence: 88 },
      { name: 'Common Cold', confidence: 40 },
    ],
    shap: [
      { feature: 'Pollen exposure', value: 0.46 },
      { feature: 'Itchy eyes', value: 0.3 },
      { feature: 'Known allergy history', value: 0.25 },
      { feature: 'No fever', value: -0.22 },
    ],
    summary:
      'Symptoms align with a seasonal allergy flare given your known pollen sensitivity. Antihistamines and limiting outdoor exposure on high-pollen days may provide relief.',
  },
]

export const symptomCategories = [
  { category: 'General', symptoms: ['Fever', 'Fatigue', 'Chills', 'Body ache', 'Weight loss'] },
  { category: 'Respiratory', symptoms: ['Cough', 'Shortness of breath', 'Sore throat', 'Runny nose', 'Wheezing'] },
  { category: 'Digestive', symptoms: ['Nausea', 'Vomiting', 'Diarrhea', 'Abdominal pain', 'Loss of appetite'] },
  { category: 'Neurological', symptoms: ['Headache', 'Dizziness', 'Blurred vision', 'Numbness', 'Confusion'] },
  { category: 'Cardiac', symptoms: ['Chest pain', 'Palpitations', 'Swelling', 'Fainting'] },
]

export const medicines = [
  {
    name: 'Paracetamol',
    brand: 'Calpol / Tylenol',
    manufacturer: 'GSK Pharmaceuticals',
    uses: 'Relief of mild to moderate pain and reduction of fever.',
    dosage: '500–1000 mg every 4–6 hours (max 4 g/day)',
    sideEffects: ['Nausea', 'Rash (rare)', 'Liver strain with overdose'],
    precautions: 'Avoid alcohol. Consult a doctor if you have liver conditions.',
  },
  {
    name: 'Salbutamol',
    brand: 'Ventolin',
    manufacturer: 'GSK Pharmaceuticals',
    uses: 'Relieves bronchospasm in asthma and COPD.',
    dosage: '1–2 inhalations as needed, up to 4 times daily',
    sideEffects: ['Tremor', 'Increased heart rate', 'Headache'],
    precautions: 'Overuse may reduce effectiveness. Seek help if breathing worsens.',
  },
  {
    name: 'Cetirizine',
    brand: 'Zyrtec',
    manufacturer: 'Johnson & Johnson',
    uses: 'Relief of allergy symptoms such as sneezing and itching.',
    dosage: '10 mg once daily',
    sideEffects: ['Drowsiness', 'Dry mouth', 'Fatigue'],
    precautions: 'May cause drowsiness. Avoid driving until you know how it affects you.',
  },
  {
    name: 'Vitamin D3',
    brand: 'Cholecalciferol',
    manufacturer: 'Nature Made',
    uses: 'Supports bone health and immune function.',
    dosage: '1000–2000 IU once daily',
    sideEffects: ['Rare at recommended doses'],
    precautions: 'Do not exceed recommended dose without medical advice.',
  },
  {
    name: 'Ibuprofen',
    brand: 'Advil / Nurofen',
    manufacturer: 'Pfizer',
    uses: 'Anti-inflammatory relief of pain and fever.',
    dosage: '200–400 mg every 4–6 hours (max 1.2 g/day OTC)',
    sideEffects: ['Stomach upset', 'Heartburn', 'Dizziness'],
    precautions: 'Take with food. Avoid if you have stomach ulcers.',
  },
]

export const hospitals = [
  { name: 'Riverside General Hospital', type: 'Emergency Room', distance: '1.2 km', open: '24/7', phone: '+1 555 320 1100', x: 42, y: 38 },
  { name: 'Maple Care Clinic', type: 'Specialty Clinic', distance: '2.4 km', open: '8am – 9pm', phone: '+1 555 771 4420', x: 66, y: 55 },
  { name: 'Northgate Medical Center', type: 'Emergency Room', distance: '3.1 km', open: '24/7', phone: '+1 555 902 3311', x: 30, y: 66 },
  { name: 'Sunrise Family Practice', type: 'Specialty Clinic', distance: '4.0 km', open: '9am – 6pm', phone: '+1 555 118 7765', x: 74, y: 28 },
]

export const conversations = [
  { id: 'c1', title: 'Recent flu symptoms', preview: 'What should I watch for?', active: true },
  { id: 'c2', title: 'Lowering blood pressure', preview: 'Diet and lifestyle tips' },
  { id: 'c3', title: 'Inhaler side effects', preview: 'Is a fast heartbeat normal?' },
]

export const presetPrompts = [
  'Explain my recent symptoms',
  'Side effects of my medication',
  'Tips to lower blood pressure',
  'Is my heart rate normal?',
]
