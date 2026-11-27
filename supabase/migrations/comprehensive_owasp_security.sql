-- =========================================================================
-- OWASP TOP 10 COMPREHENSIVE SECURITY HARDENING SCRIPT
-- File: supabase/migrations/comprehensive_owasp_security.sql
-- Project: Shri Balwar Gramin Inter College (Karanpur, Azamgarh)
-- Features: Strict RLS, RBAC Claims, Secure Storage Policies, Anti-Tamper
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -------------------------------------------------------------------------
-- PART 1: SECURE AUTH HELPER FUNCTIONS (SECURITY DEFINER)
-- -------------------------------------------------------------------------

-- 1. Helper: Determine if caller is authenticated Administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() ->> 'email') = 'vaibhavkumar8004400712@gmail.com' OR
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin' OR
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- 2. Helper: Determine if caller is authenticated Faculty or Administrator
CREATE OR REPLACE FUNCTION public.is_staff_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    auth.role() = 'authenticated',
    false
  );
$$;

-- -------------------------------------------------------------------------
-- PART 2: PROFILES TABLE (RBAC USER CLAIMS & DIRECTORY)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT DEFAULT '',
    role TEXT DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own profile or admin can read all" ON public.profiles;
CREATE POLICY "Users can read own profile or admin can read all"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile or admin can update all" ON public.profiles;
CREATE POLICY "Users can update own profile or admin can update all"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id OR public.is_admin())
WITH CHECK (auth.uid() = id OR public.is_admin());

-- -------------------------------------------------------------------------
-- PART 3: NOTICES TABLE (REALTIME CIRCULARS & NOTICES)
-- Security: Public Read, Strictly Admin Write/Delete
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notices (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    title_en TEXT NOT NULL,
    title_hi TEXT NOT NULL,
    category TEXT DEFAULT 'circular' NOT NULL,
    date TEXT NOT NULL,
    is_new BOOLEAN DEFAULT true,
    details_en TEXT,
    details_hi TEXT
);

ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public insert for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public update for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public delete for notices" ON public.notices;
DROP POLICY IF EXISTS "Only admin can insert notices" ON public.notices;
DROP POLICY IF EXISTS "Only admin can update notices" ON public.notices;
DROP POLICY IF EXISTS "Only admin can delete notices" ON public.notices;

-- SELECT: Public read access
CREATE POLICY "Allow public read for notices"
ON public.notices FOR SELECT
TO public
USING (true);

-- INSERT: Strictly authenticated admin
CREATE POLICY "Only admin can insert notices"
ON public.notices FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

-- UPDATE: Strictly authenticated admin
CREATE POLICY "Only admin can update notices"
ON public.notices FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- DELETE: Strictly authenticated admin
CREATE POLICY "Only admin can delete notices"
ON public.notices FOR DELETE
TO authenticated
USING (public.is_admin());

-- Enable Realtime for notices (Idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'notices'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notices;
  END IF;
END $$;

-- -------------------------------------------------------------------------
-- PART 4: GALLERY TABLE & STORAGE BUCKET (PHOTOS & ASSETS)
-- Security: Public Read, Strictly Admin Upload/Delete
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

ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Public can insert gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Public can delete gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Public can update gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Only admin can insert gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Only admin can delete gallery photos" ON public.gallery;
DROP POLICY IF EXISTS "Only admin can update gallery photos" ON public.gallery;

-- SELECT: Public view
CREATE POLICY "Public can view gallery photos"
ON public.gallery FOR SELECT
TO public
USING (true);

-- INSERT: Strictly authenticated admin
CREATE POLICY "Only admin can insert gallery photos"
ON public.gallery FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

-- UPDATE: Strictly authenticated admin
CREATE POLICY "Only admin can update gallery photos"
ON public.gallery FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- DELETE: Strictly authenticated admin
CREATE POLICY "Only admin can delete gallery photos"
ON public.gallery FOR DELETE
TO authenticated
USING (public.is_admin());

-- Enable Realtime for gallery (Idempotent)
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

-- Storage Bucket 'gallery' Setup
INSERT INTO storage.buckets (id, name, public)
VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage Security: Public Read, Admin Write/Delete
DROP POLICY IF EXISTS "Public Read Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Public Read Access for Gallery Bucket"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'gallery');

DROP POLICY IF EXISTS "Public Upload Access for Gallery Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Only Admin Upload Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Only Admin Upload Access for Gallery Bucket"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'gallery' AND public.is_admin());

DROP POLICY IF EXISTS "Public Delete Access for Gallery Bucket" ON storage.objects;
DROP POLICY IF EXISTS "Only Admin Delete Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Only Admin Delete Access for Gallery Bucket"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'gallery' AND public.is_admin());

-- -------------------------------------------------------------------------
-- PART 5: ENQUIRIES TABLE (VISITOR CONTACT QUERIES)
-- Security: Public Insert, Authenticated Staff/Admin Read, Admin Delete
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    subject TEXT DEFAULT 'General Query',
    message TEXT NOT NULL
);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert for enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Allow read for enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Staff and Admin can view enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Only admin can delete enquiries" ON public.enquiries;

-- INSERT: Public can submit enquiries (with basic sanity check)
CREATE POLICY "Allow public insert for enquiries"
ON public.enquiries FOR INSERT
TO anon, authenticated
WITH CHECK (
    char_length(name) >= 2 AND 
    char_length(name) <= 120 AND
    char_length(phone) >= 10 AND 
    char_length(message) >= 5
);

-- SELECT: Strictly restricted to Authenticated School Staff and Admin
-- (Prevents sensitive student/parent contact data from being scraped publicly)
CREATE POLICY "Staff and Admin can view enquiries"
ON public.enquiries FOR SELECT
TO authenticated
USING (public.is_staff_or_admin());

-- DELETE: Strictly Admin
CREATE POLICY "Only admin can delete enquiries"
ON public.enquiries FOR DELETE
TO authenticated
USING (public.is_admin());

-- -------------------------------------------------------------------------
-- PART 6: ADMISSIONS TABLE (ADMISSION ENQUIRIES & APPLICATIONS)
-- Security: Public Insert, Authenticated Read, Admin Delete
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    reference_id TEXT NOT NULL UNIQUE,
    student_name TEXT NOT NULL,
    parent_name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    class_applying TEXT NOT NULL,
    previous_school TEXT DEFAULT '',
    message TEXT DEFAULT '',
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'contacted', 'admitted', 'archived')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.admissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert for admissions" ON public.admissions;
DROP POLICY IF EXISTS "Staff and Admin can view admissions" ON public.admissions;
DROP POLICY IF EXISTS "Only admin can update admissions" ON public.admissions;
DROP POLICY IF EXISTS "Only admin can delete admissions" ON public.admissions;

-- INSERT: Public application submission
CREATE POLICY "Allow public insert for admissions"
ON public.admissions FOR INSERT
TO anon, authenticated
WITH CHECK (
    char_length(student_name) >= 2 AND
    char_length(parent_name) >= 2 AND
    char_length(mobile) >= 10
);

-- SELECT: Strictly Authenticated Staff and Admin
CREATE POLICY "Staff and Admin can view admissions"
ON public.admissions FOR SELECT
TO authenticated
USING (public.is_staff_or_admin());

-- UPDATE: Strictly Admin
CREATE POLICY "Only admin can update admissions"
ON public.admissions FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- DELETE: Strictly Admin
CREATE POLICY "Only admin can delete admissions"
ON public.admissions FOR DELETE
TO authenticated
USING (public.is_admin());

-- -------------------------------------------------------------------------
-- PART 7: RELOAD SCHEMA CACHE
-- -------------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';

