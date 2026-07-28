-- ==============================================================================
-- HealthSphere Supabase Database Migration
-- Phase 3: Personal Health Module
-- Description: Creates allergies, chronic_conditions, family_history, lifestyle, and vital_logs tables
-- ==============================================================================

-- 1. Create Allergies Table
CREATE TABLE IF NOT EXISTS public.allergies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    allergen_name TEXT NOT NULL,
    allergen_type TEXT CHECK (allergen_type IN ('food', 'medication', 'environment', 'insect', 'pet', 'other')) DEFAULT 'other',
    severity TEXT CHECK (severity IN ('mild', 'moderate', 'severe', 'life_threatening')) NOT NULL DEFAULT 'mild',
    reaction TEXT,
    diagnosed_at DATE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.allergies IS 'Tracks user allergies, reactions, and severity levels.';

-- Indexes for Allergies
CREATE INDEX IF NOT EXISTS idx_allergies_user_id ON public.allergies(user_id);
CREATE INDEX IF NOT EXISTS idx_allergies_allergen_name ON public.allergies(allergen_name);

-- Trigger for Allergies updated_at
CREATE TRIGGER set_allergies_updated_at
    BEFORE UPDATE ON public.allergies
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Allergies
ALTER TABLE public.allergies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their allergies"
    ON public.allergies FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their allergies"
    ON public.allergies FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their allergies"
    ON public.allergies FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their allergies"
    ON public.allergies FOR DELETE
    USING (auth.uid() = user_id);


-- 2. Create Chronic Conditions Table
CREATE TABLE IF NOT EXISTS public.chronic_conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    condition_name TEXT NOT NULL,
    diagnosis_date DATE,
    severity TEXT CHECK (severity IN ('mild', 'moderate', 'severe')) DEFAULT 'moderate',
    status TEXT CHECK (status IN ('active', 'remission', 'resolved', 'controlled')) NOT NULL DEFAULT 'active',
    managing_doctor TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.chronic_conditions IS 'Tracks long-term medical conditions and their active statuses.';

-- Indexes for Chronic Conditions
CREATE INDEX IF NOT EXISTS idx_chronic_conditions_user_id ON public.chronic_conditions(user_id);
CREATE INDEX IF NOT EXISTS idx_chronic_conditions_status ON public.chronic_conditions(status);

-- Trigger for Chronic Conditions updated_at
CREATE TRIGGER set_chronic_conditions_updated_at
    BEFORE UPDATE ON public.chronic_conditions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Chronic Conditions
ALTER TABLE public.chronic_conditions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their chronic conditions"
    ON public.chronic_conditions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their chronic conditions"
    ON public.chronic_conditions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their chronic conditions"
    ON public.chronic_conditions FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their chronic conditions"
    ON public.chronic_conditions FOR DELETE
    USING (auth.uid() = user_id);


-- 3. Create Family History Table
CREATE TABLE IF NOT EXISTS public.family_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    relative_relation TEXT NOT NULL CHECK (relative_relation IN (
        'father', 'mother', 'brother', 'sister', 
        'grandfather_maternal', 'grandmother_maternal', 
        'grandfather_paternal', 'grandmother_paternal', 
        'uncle', 'aunt', 'other'
    )),
    condition_name TEXT NOT NULL,
    age_at_diagnosis INT CHECK (age_at_diagnosis IS NULL OR (age_at_diagnosis >= 0 AND age_at_diagnosis <= 120)),
    is_deceased BOOLEAN DEFAULT FALSE,
    cause_of_death TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.family_history IS 'Stores hereditary and family medical history.';

-- Indexes for Family History
CREATE INDEX IF NOT EXISTS idx_family_history_user_id ON public.family_history(user_id);

-- Trigger for Family History updated_at
CREATE TRIGGER set_family_history_updated_at
    BEFORE UPDATE ON public.family_history
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Family History
ALTER TABLE public.family_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their family history"
    ON public.family_history FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their family history"
    ON public.family_history FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their family history"
    ON public.family_history FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their family history"
    ON public.family_history FOR DELETE
    USING (auth.uid() = user_id);


-- 4. Create Lifestyle Table
CREATE TABLE IF NOT EXISTS public.lifestyle (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    sleep_hours_per_day NUMERIC(3,1) CHECK (sleep_hours_per_day IS NULL OR (sleep_hours_per_day >= 0 AND sleep_hours_per_day <= 24)),
    exercise_frequency_per_week INT CHECK (exercise_frequency_per_week IS NULL OR (exercise_frequency_per_week >= 0 AND exercise_frequency_per_week <= 21)),
    smoking_status TEXT CHECK (smoking_status IN ('never', 'former', 'current_light', 'current_heavy')) DEFAULT 'never',
    alcohol_frequency TEXT CHECK (alcohol_frequency IN ('never', 'rarely', 'weekly', 'daily')) DEFAULT 'never',
    stress_level TEXT CHECK (stress_level IN ('low', 'moderate', 'high', 'extreme')) DEFAULT 'moderate',
    diet_type TEXT CHECK (diet_type IN ('omnivore', 'vegetarian', 'vegan', 'keto', 'paleo', 'mediterranean', 'other')) DEFAULT 'omnivore',
    water_intake_liters NUMERIC(3,1) CHECK (water_intake_liters IS NULL OR (water_intake_liters >= 0 AND water_intake_liters <= 15)),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.lifestyle IS 'Stores general daily habits and lifestyle wellness metrics.';

-- Indexes for Lifestyle
CREATE INDEX IF NOT EXISTS idx_lifestyle_user_id ON public.lifestyle(user_id);

-- Trigger for Lifestyle updated_at
CREATE TRIGGER set_lifestyle_updated_at
    BEFORE UPDATE ON public.lifestyle
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Lifestyle
ALTER TABLE public.lifestyle ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their lifestyle profile"
    ON public.lifestyle FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their lifestyle profile"
    ON public.lifestyle FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their lifestyle profile"
    ON public.lifestyle FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their lifestyle profile"
    ON public.lifestyle FOR DELETE
    USING (auth.uid() = user_id);


-- 5. Create Vital Logs Table
CREATE TABLE IF NOT EXISTS public.vital_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    systolic_bp INT CHECK (systolic_bp IS NULL OR (systolic_bp >= 40 AND systolic_bp <= 300)),
    diastolic_bp INT CHECK (diastolic_bp IS NULL OR (diastolic_bp >= 20 AND diastolic_bp <= 200)),
    heart_rate INT CHECK (heart_rate IS NULL OR (heart_rate >= 30 AND heart_rate <= 250)),
    blood_sugar_mg_dl NUMERIC(5,1) CHECK (blood_sugar_mg_dl IS NULL OR (blood_sugar_mg_dl >= 20 AND blood_sugar_mg_dl <= 1000)),
    temperature_c NUMERIC(4,1) CHECK (temperature_c IS NULL OR (temperature_c >= 30.0 AND temperature_c <= 45.0)),
    oxygen_saturation_pct NUMERIC(4,1) CHECK (oxygen_saturation_pct IS NULL OR (oxygen_saturation_pct >= 50.0 AND oxygen_saturation_pct <= 100.0)),
    weight_kg NUMERIC(5,2) CHECK (weight_kg IS NULL OR (weight_kg > 0 AND weight_kg < 500)),
    bmi NUMERIC(4,1) CHECK (bmi IS NULL OR (bmi > 0 AND bmi < 100)),
    logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.vital_logs IS 'Stores time-series physiological vitals measurements logged by users.';

-- Indexes for Vital Logs
CREATE INDEX IF NOT EXISTS idx_vital_logs_user_id ON public.vital_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_vital_logs_user_logged_at ON public.vital_logs(user_id, logged_at DESC);

-- RLS for Vital Logs
ALTER TABLE public.vital_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their vital logs"
    ON public.vital_logs FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their vital logs"
    ON public.vital_logs FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their vital logs"
    ON public.vital_logs FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their vital logs"
    ON public.vital_logs FOR DELETE
    USING (auth.uid() = user_id);
