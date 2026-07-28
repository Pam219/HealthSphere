-- ==============================================================================
-- HealthSphere Supabase Database Migration
-- Phase 5: Disease Prediction Module
-- Description: Creates disease_predictions and prediction_symptoms tables
-- ==============================================================================

-- 1. Create Disease Predictions Table
CREATE TABLE IF NOT EXISTS public.disease_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    predicted_disease TEXT NOT NULL,
    confidence_score NUMERIC(5,4) NOT NULL CHECK (confidence_score >= 0.0000 AND confidence_score <= 1.0000),
    severity_level TEXT CHECK (severity_level IN ('low', 'moderate', 'high', 'critical')) DEFAULT 'moderate',
    model_version TEXT NOT NULL DEFAULT 'v1.0.0',
    shap_explanation JSONB DEFAULT '{}'::jsonb,
    llm_explanation TEXT,
    recommendations TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.disease_predictions IS 'Stores ML model disease predictions, confidence scores, SHAP explanations, and recommendations.';

-- Indexes for Disease Predictions
CREATE INDEX IF NOT EXISTS idx_disease_predictions_user_id ON public.disease_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_disease_predictions_user_created ON public.disease_predictions(user_id, created_at DESC);

-- RLS for Disease Predictions
ALTER TABLE public.disease_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their disease predictions"
    ON public.disease_predictions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their disease predictions"
    ON public.disease_predictions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their disease predictions"
    ON public.disease_predictions FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their disease predictions"
    ON public.disease_predictions FOR DELETE
    USING (auth.uid() = user_id);


-- 2. Create Prediction Symptoms (Many-to-Many Relationship Table)
CREATE TABLE IF NOT EXISTS public.prediction_symptoms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prediction_id UUID NOT NULL REFERENCES public.disease_predictions(id) ON DELETE CASCADE,
    symptom_id UUID REFERENCES public.symptoms(id) ON DELETE SET NULL,
    symptom_name TEXT NOT NULL,
    impact_score NUMERIC(5,4) CHECK (impact_score IS NULL OR (impact_score >= 0.0000 AND impact_score <= 1.0000)),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.prediction_symptoms IS 'Junction table mapping input symptoms and feature importance scores to disease predictions.';

-- Indexes for Prediction Symptoms
CREATE INDEX IF NOT EXISTS idx_prediction_symptoms_prediction_id ON public.prediction_symptoms(prediction_id);
CREATE INDEX IF NOT EXISTS idx_prediction_symptoms_symptom_id ON public.prediction_symptoms(symptom_id);

-- RLS for Prediction Symptoms
ALTER TABLE public.prediction_symptoms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view symptoms of their predictions"
    ON public.prediction_symptoms FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.disease_predictions dp
            WHERE dp.id = prediction_symptoms.prediction_id
            AND dp.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert symptoms for their predictions"
    ON public.prediction_symptoms FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.disease_predictions dp
            WHERE dp.id = prediction_symptoms.prediction_id
            AND dp.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update symptoms of their predictions"
    ON public.prediction_symptoms FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.disease_predictions dp
            WHERE dp.id = prediction_symptoms.prediction_id
            AND dp.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.disease_predictions dp
            WHERE dp.id = prediction_symptoms.prediction_id
            AND dp.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete symptoms of their predictions"
    ON public.prediction_symptoms FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.disease_predictions dp
            WHERE dp.id = prediction_symptoms.prediction_id
            AND dp.user_id = auth.uid()
        )
    );
