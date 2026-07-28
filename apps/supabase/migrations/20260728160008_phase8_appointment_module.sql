-- ==============================================================================
-- HealthSphere Supabase Database Migration
-- Phase 8: Appointment Module
-- Description: Creates hospitals and appointments tables
-- ==============================================================================

-- 1. Create Hospitals Table
CREATE TABLE IF NOT EXISTS public.hospitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    postal_code TEXT,
    latitude NUMERIC(10,8) CHECK (latitude IS NULL OR (latitude >= -90 AND latitude <= 90)),
    longitude NUMERIC(11,8) CHECK (longitude IS NULL OR (longitude >= -180 AND longitude <= 180)),
    phone_number TEXT,
    emergency_services_available BOOLEAN NOT NULL DEFAULT FALSE,
    rating NUMERIC(3,2) CHECK (rating IS NULL OR (rating >= 0 AND rating <= 5.0)),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.hospitals IS 'Directory of hospitals, clinics, and emergency healthcare providers.';

-- Indexes for Hospitals
CREATE INDEX IF NOT EXISTS idx_hospitals_city_state ON public.hospitals(city, state);
CREATE INDEX IF NOT EXISTS idx_hospitals_emergency ON public.hospitals(emergency_services_available);
CREATE INDEX IF NOT EXISTS idx_hospitals_name_trgm ON public.hospitals USING gin (name gin_trgm_ops);

-- Trigger for Hospitals updated_at
CREATE TRIGGER set_hospitals_updated_at
    BEFORE UPDATE ON public.hospitals
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Hospitals (Public read access)
ALTER TABLE public.hospitals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view hospitals"
    ON public.hospitals FOR SELECT
    USING (true);


-- 2. Create Appointments Table
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    hospital_id UUID REFERENCES public.hospitals(id) ON DELETE SET NULL,
    doctor_name TEXT NOT NULL,
    specialty TEXT,
    appointment_date TIMESTAMPTZ NOT NULL,
    status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')) NOT NULL DEFAULT 'scheduled',
    reason_for_visit TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.appointments IS 'Stores medical appointments booked by users with doctors or hospitals.';

-- Indexes for Appointments
CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON public.appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_hospital_id ON public.appointments(hospital_id);
CREATE INDEX IF NOT EXISTS idx_appointments_user_date ON public.appointments(user_id, appointment_date DESC);

-- Trigger for Appointments updated_at
CREATE TRIGGER set_appointments_updated_at
    BEFORE UPDATE ON public.appointments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS for Appointments
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their appointments"
    ON public.appointments FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their appointments"
    ON public.appointments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their appointments"
    ON public.appointments FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their appointments"
    ON public.appointments FOR DELETE
    USING (auth.uid() = user_id);
