-- ==============================================================================
-- HealthSphere Supabase Database Migration
-- Phase 6: Medication Module
-- Description: Creates medications, medication_reminders, and medication_logs tables
-- ==============================================================================

-- 1. Create Medications Table
CREATE TABLE IF NOT EXISTS public.medications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    form TEXT CHECK (form IN ('tablet', 'capsule', 'liquid', 'injection', 'inhaler', 'topical', 'patch', 'drops', 'other')) DEFAULT 'tablet',
    frequency TEXT NOT NULL,
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    prescribing_doctor TEXT,
    status TEXT CHECK (status IN ('active', 'discontinued', 'completed')) NOT NULL DEFAULT 'active',
    instructions TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.medications IS 'Stores user prescription and over-the-counter medication records.';

-- Indexes for Medications
CREATE INDEX IF NOT EXISTS idx_medications_user_id ON public.medications(user_id);
CREATE INDEX IF NOT EXISTS idx_medications_status ON public.medications(status);

-- Trigger for Medications updated_at
CREATE TRIGGER set_medications_updated_at
    BEFORE UPDATE ON public.medications
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Medications
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their medications"
    ON public.medications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their medications"
    ON public.medications FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their medications"
    ON public.medications FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their medications"
    ON public.medications FOR DELETE
    USING (auth.uid() = user_id);


-- 2. Create Medication Reminders Table
CREATE TABLE IF NOT EXISTS public.medication_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medication_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reminder_time TIME NOT NULL,
    days_of_week INT[] DEFAULT ARRAY[0,1,2,3,4,5,6],
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.medication_reminders IS 'Schedules daily/weekly reminder times for active user medications.';

-- Indexes for Medication Reminders
CREATE INDEX IF NOT EXISTS idx_medication_reminders_medication_id ON public.medication_reminders(medication_id);
CREATE INDEX IF NOT EXISTS idx_medication_reminders_user_id ON public.medication_reminders(user_id);

-- Trigger for Medication Reminders updated_at
CREATE TRIGGER set_medication_reminders_updated_at
    BEFORE UPDATE ON public.medication_reminders
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Medication Reminders
ALTER TABLE public.medication_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their medication reminders"
    ON public.medication_reminders FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their medication reminders"
    ON public.medication_reminders FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their medication reminders"
    ON public.medication_reminders FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their medication reminders"
    ON public.medication_reminders FOR DELETE
    USING (auth.uid() = user_id);


-- 3. Create Medication Logs Table
CREATE TABLE IF NOT EXISTS public.medication_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medication_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    scheduled_time TIMESTAMPTZ NOT NULL,
    taken_at TIMESTAMPTZ,
    status TEXT CHECK (status IN ('taken', 'skipped', 'missed')) NOT NULL DEFAULT 'taken',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.medication_logs IS 'Tracks actual intake history (taken, skipped, missed) for prescribed medications.';

-- Indexes for Medication Logs
CREATE INDEX IF NOT EXISTS idx_medication_logs_medication_id ON public.medication_logs(medication_id);
CREATE INDEX IF NOT EXISTS idx_medication_logs_user_id ON public.medication_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_medication_logs_user_scheduled ON public.medication_logs(user_id, scheduled_time DESC);

-- RLS for Medication Logs
ALTER TABLE public.medication_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their medication logs"
    ON public.medication_logs FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their medication logs"
    ON public.medication_logs FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their medication logs"
    ON public.medication_logs FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their medication logs"
    ON public.medication_logs FOR DELETE
    USING (auth.uid() = user_id);
