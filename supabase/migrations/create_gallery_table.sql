-- =========================================================================
-- MIGRATION: CREATE PUBLIC.GALLERY TABLE AND SETUP REALTIME + RLS
-- File: supabase/migrations/create_gallery_table.sql
-- Project: Shri Balwar Gramin Inter College (Karanpur, Azamgarh)
-- =========================================================================

-- 1. Create the public.gallery table if it does not exist
CREATE TABLE IF NOT EXISTS public.gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url TEXT NOT NULL,
    storage_path TEXT,
    title_hi TEXT DEFAULT '',
    title_en TEXT DEFAULT '',
    caption_hi TEXT DEFAULT '',
    caption_en TEXT DEFAULT '',
    category TEXT DEFAULT 'campus' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

-- 3. Strict RLS Policies for gallery (SELECT public, INSERT/UPDATE/DELETE authenticated only)
DROP POLICY IF EXISTS "Public can view gallery photos" ON public.gallery;
CREATE POLICY "Public can view gallery photos"
ON public.gallery
FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "Public can insert gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Only admin can insert gallery photos" ON public.gallery;
CREATE POLICY "Only admin can insert gallery photos"
ON public.gallery
FOR INSERT
TO authenticated
WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public can delete gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Only admin can delete gallery photos" ON public.gallery;
CREATE POLICY "Only admin can delete gallery photos"
ON public.gallery
FOR DELETE
TO authenticated
USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public can update gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Only admin can update gallery photos" ON public.gallery;
CREATE POLICY "Only admin can update gallery photos"
ON public.gallery
FOR UPDATE
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- 4. Enable Realtime Publication for public.gallery (Idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'gallery'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.gallery;
  END IF;
END $$;

-- 5. Create Public Storage Bucket 'gallery' for dynamic photo uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage Policy 1: Allow public read access to all files in 'gallery' bucket
DROP POLICY IF EXISTS "Public Read Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Public Read Access for Gallery Bucket"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'gallery');

-- Storage Policy 2: Allow upload to 'gallery' bucket (Authenticated Admin only)
DROP POLICY IF EXISTS "Public Upload Access for Gallery Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Only Admin Upload Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Only Admin Upload Access for Gallery Bucket"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'gallery' AND auth.role() = 'authenticated');

-- Storage Policy 3: Allow delete from 'gallery' bucket (Authenticated Admin only)
DROP POLICY IF EXISTS "Public Delete Access for Gallery Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Only Admin Delete Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Only Admin Delete Access for Gallery Bucket"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'gallery' AND auth.role() = 'authenticated');

-- 6. Reload schema cache for PostgREST
NOTIFY pgrst, 'reload schema';

