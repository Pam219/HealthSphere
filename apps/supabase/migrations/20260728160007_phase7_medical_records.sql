-- ==============================================================================
-- HealthSphere Supabase Database Migration
-- Phase 7: Medical Records Module
-- Description: Creates medical_records, lab_reports, and vaccinations metadata tables
-- ==============================================================================

-- 1. Create Medical Records Metadata Table
CREATE TABLE IF NOT EXISTS public.medical_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    record_type TEXT CHECK (record_type IN (
        'prescription', 'lab_report', 'discharge_summary', 
        'imaging', 'vaccination', 'insurance', 'other'
    )) NOT NULL DEFAULT 'other',
    file_path TEXT NOT NULL,
    file_type TEXT,
    file_size_bytes BIGINT CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
    doctor_name TEXT,
    facility_name TEXT,
    record_date DATE NOT NULL DEFAULT CURRENT_DATE,
    tags TEXT[] DEFAULT '{}',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.medical_records IS 'Stores file metadata for user-uploaded medical documents stored in Supabase Storage.';

-- Indexes for Medical Records
CREATE INDEX IF NOT EXISTS idx_medical_records_user_id ON public.medical_records(user_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_record_type ON public.medical_records(record_type);

-- Trigger for Medical Records updated_at
CREATE TRIGGER set_medical_records_updated_at
    BEFORE UPDATE ON public.medical_records
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Medical Records
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their medical records"
    ON public.medical_records FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their medical records"
    ON public.medical_records FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their medical records"
    ON public.medical_records FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their medical records"
    ON public.medical_records FOR DELETE
    USING (auth.uid() = user_id);


-- 2. Create Lab Reports Table
CREATE TABLE IF NOT EXISTS public.lab_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id UUID REFERENCES public.medical_records(id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    lab_name TEXT,
    test_category TEXT NOT NULL,
    test_name TEXT NOT NULL,
    result_value TEXT NOT NULL,
    result_unit TEXT,
    reference_range TEXT,
    is_abnormal BOOLEAN NOT NULL DEFAULT FALSE,
    report_date DATE NOT NULL DEFAULT CURRENT_DATE,
    file_path TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.lab_reports IS 'Stores structured lab result metrics extracted or manually logged from medical lab tests.';

-- Indexes for Lab Reports
CREATE INDEX IF NOT EXISTS idx_lab_reports_user_id ON public.lab_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_lab_reports_record_id ON public.lab_reports(record_id);
CREATE INDEX IF NOT EXISTS idx_lab_reports_test_category ON public.lab_reports(test_category);

-- Trigger for Lab Reports updated_at
CREATE TRIGGER set_lab_reports_updated_at
    BEFORE UPDATE ON public.lab_reports
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Lab Reports
ALTER TABLE public.lab_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their lab reports"
    ON public.lab_reports FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their lab reports"
    ON public.lab_reports FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their lab reports"
    ON public.lab_reports FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their lab reports"
    ON public.lab_reports FOR DELETE
    USING (auth.uid() = user_id);


-- 3. Create Vaccinations Table
CREATE TABLE IF NOT EXISTS public.vaccinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    vaccine_name TEXT NOT NULL,
    dose_number INT CHECK (dose_number IS NULL OR dose_number > 0) DEFAULT 1,
    administered_date DATE NOT NULL DEFAULT CURRENT_DATE,
    next_dose_due_date DATE,
    provider_name TEXT,
    batch_number TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.vaccinations IS 'Stores user immunizations, doses, and upcoming due dates.';

-- Indexes for Vaccinations
CREATE INDEX IF NOT EXISTS idx_vaccinations_user_id ON public.vaccinations(user_id);

-- Trigger for Vaccinations updated_at
CREATE TRIGGER set_vaccinations_updated_at
    BEFORE UPDATE ON public.vaccinations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Vaccinations
ALTER TABLE public.vaccinations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their vaccinations"
    ON public.vaccinations FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their vaccinations"
    ON public.vaccinations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their vaccinations"
    ON public.vaccinations FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their vaccinations"
    ON public.vaccinations FOR DELETE
    USING (auth.uid() = user_id);
