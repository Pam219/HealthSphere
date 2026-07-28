-- ==============================================================================
-- HealthSphere Supabase Database Migration
-- Phase 11: Supabase Storage Buckets & Security Setup
-- Description: Initializes storage buckets and sets up Row Level Security policies
-- ==============================================================================

-- 1. Register Supabase Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('avatars', 'avatars', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('medical-records', 'medical-records', false, 52428800, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('lab-reports', 'lab-reports', false, 52428800, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('prescriptions', 'prescriptions', false, 52428800, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('vaccination-records', 'vaccination-records', false, 52428800, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('insurance-documents', 'insurance-documents', false, 52428800, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Storage Objects RLS Policies for Avatars (Public Read, Owner Write)
CREATE POLICY "Public Avatars Access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 3. Storage Objects RLS Policies for Private User Medical Storage Buckets
CREATE POLICY "Users can read their own medical storage files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id IN ('medical-records', 'lab-reports', 'prescriptions', 'vaccination-records', 'insurance-documents')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can upload their own medical storage files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('medical-records', 'lab-reports', 'prescriptions', 'vaccination-records', 'insurance-documents')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update their own medical storage files"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('medical-records', 'lab-reports', 'prescriptions', 'vaccination-records', 'insurance-documents')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own medical storage files"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('medical-records', 'lab-reports', 'prescriptions', 'vaccination-records', 'insurance-documents')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
