-- ==============================================================================
-- HealthSphere Supabase Database Migration
-- Phase 4: Symptom Module
-- Description: Creates master symptoms lookup table and symptom_logs table
-- ==============================================================================

-- 1. Create Master Symptoms Lookup Table
CREATE TABLE IF NOT EXISTS public.symptoms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL CHECK (category IN (
        'general', 'respiratory', 'cardiovascular', 'gastrointestinal', 
        'neurological', 'musculoskeletal', 'dermatological', 
        'psychiatric', 'ent', 'other'
    )) DEFAULT 'general',
    description TEXT,
    severity_default TEXT CHECK (severity_default IN ('mild', 'moderate', 'severe')) DEFAULT 'mild',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.symptoms IS 'Master lookup dictionary of symptoms to prevent duplication.';

-- Indexes for Symptoms
CREATE INDEX IF NOT EXISTS idx_symptoms_name ON public.symptoms(name);
CREATE INDEX IF NOT EXISTS idx_symptoms_category ON public.symptoms(category);
CREATE INDEX IF NOT EXISTS idx_symptoms_name_trgm ON public.symptoms USING gin (name gin_trgm_ops);

-- RLS for Master Symptoms Table
ALTER TABLE public.symptoms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view master symptoms"
    ON public.symptoms FOR SELECT
    USING (true);


-- 2. Create Symptom Logs Table
CREATE TABLE IF NOT EXISTS public.symptom_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    symptom_id UUID NOT NULL REFERENCES public.symptoms(id) ON DELETE RESTRICT,
    severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'extreme')) DEFAULT 'moderate',
    duration_days INT CHECK (duration_days IS NULL OR duration_days >= 0) DEFAULT 1,
    body_part TEXT,
    notes TEXT,
    logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.symptom_logs IS 'Stores historical symptom occurrences logged by individual users.';

-- Indexes for Symptom Logs
CREATE INDEX IF NOT EXISTS idx_symptom_logs_user_id ON public.symptom_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_symptom_id ON public.symptom_logs(symptom_id);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_user_logged ON public.symptom_logs(user_id, logged_at DESC);

-- RLS for Symptom Logs
ALTER TABLE public.symptom_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own symptom logs"
    ON public.symptom_logs FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own symptom logs"
    ON public.symptom_logs FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own symptom logs"
    ON public.symptom_logs FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own symptom logs"
    ON public.symptom_logs FOR DELETE
    USING (auth.uid() = user_id);
