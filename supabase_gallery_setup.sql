-- =========================================================================
-- SUPABASE GALLERY TABLE & STORAGE BUCKET SETUP SCRIPT
-- Project: Shri Balwar Gramin Inter College (Karanpur, Azamgarh)
-- =========================================================================

-- -------------------------------------------------------------------------
-- PART 1: CREATE PUBLIC GALLERY TABLE
-- -------------------------------------------------------------------------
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

-- Enable Row Level Security (RLS)
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

-- 1. Public Read Policy: Allow anyone (visitors & students) to view gallery photos
DROP POLICY IF EXISTS "Public can view gallery photos" ON public.gallery;
CREATE POLICY "Public can view gallery photos"
ON public.gallery
FOR SELECT
TO public
USING (true);

-- 2. Open Insert Policy
DROP POLICY IF EXISTS "Public can insert gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Authenticated users can insert gallery photos" ON public.gallery;
CREATE POLICY "Public can insert gallery photos"
ON public.gallery
FOR INSERT
TO public
WITH CHECK (true);

-- 3. Open Delete Policy
DROP POLICY IF EXISTS "Public can delete gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Authenticated users can delete gallery photos" ON public.gallery;
CREATE POLICY "Public can delete gallery photos"
ON public.gallery
FOR DELETE
TO public
USING (true);

-- 4. Open Update Policy
DROP POLICY IF EXISTS "Public can update gallery photos" ON public.gallery;
CREATE POLICY "Public can update gallery photos"
ON public.gallery
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- 5. Enable Realtime Replication for gallery table (safe idempotent block)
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

-- -------------------------------------------------------------------------
-- PART 2: CREATE SUPABASE STORAGE BUCKET FOR GALLERY (PUBLIC)
-- -------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage Policy 1: Allow public read access to all files in 'gallery' bucket
DROP POLICY IF EXISTS "Public Read Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Public Read Access for Gallery Bucket"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'gallery');

-- Storage Policy 2: Allow upload to 'gallery' bucket
DROP POLICY IF EXISTS "Public Upload Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Public Upload Access for Gallery Bucket"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'gallery');

-- Storage Policy 3: Allow delete from 'gallery' bucket
DROP POLICY IF EXISTS "Public Delete Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Public Delete Access for Gallery Bucket"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'gallery');

-- 6. Reload schema cache for PostgREST
NOTIFY pgrst, 'reload schema';
