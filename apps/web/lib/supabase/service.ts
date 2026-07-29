import { createClient as createBrowserClient } from './client'
import { user as mockUser, vitalTrends as mockVitalTrends, recentPredictions as mockPredictions, medicines as mockMedicines } from '../mock-data'

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}

export async function getUserProfile() {
  if (!isSupabaseConfigured()) {
    return mockUser
  }

  const supabase = createBrowserClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return mockUser

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return profile || mockUser
}

export async function getHealthMetrics() {
  if (!isSupabaseConfigured()) {
    return mockVitalTrends
  }

  const supabase = createBrowserClient()
  const { data: metrics } = await supabase
    .from('health_metrics')
    .select('*')
    .order('created_at', { ascending: true })

  return metrics && metrics.length ? metrics : mockVitalTrends
}

export async function getPredictions() {
  if (!isSupabaseConfigured()) {
    return mockPredictions
  }

  const supabase = createBrowserClient()
  const { data: predictions } = await supabase
    .from('prediction_history')
    .select('*')
    .order('created_at', { ascending: false })

  return predictions && predictions.length ? predictions : mockPredictions
}

export async function savePrediction(predictionData: any) {
  if (!isSupabaseConfigured()) {
    return { success: true, data: predictionData }
  }

  const supabase = createBrowserClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('prediction_history')
    .insert([{ ...predictionData, user_id: user?.id }])

  if (error) throw error
  return { success: true, data }
}

export async function searchMedicines(query: string) {
  if (!query.trim()) return mockMedicines
  const q = query.toLowerCase()
  return mockMedicines.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.brand.toLowerCase().includes(q) ||
      m.uses.toLowerCase().includes(q)
  )
}
