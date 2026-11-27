-- =========================================================================
-- COMPLETE SUPABASE SETUP SCRIPT: ADMIN USER & REALTIME NOTICES TABLE
-- Project: Shri Balwar Gramin Inter College (Karanpur, Azamgarh)
-- =========================================================================

-- -------------------------------------------------------------------------
-- PART 1: ENABLE REQUIRED EXTENSIONS
-- -------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -------------------------------------------------------------------------
-- PART 2: SEED DEFAULT ADMIN USER (CONFIRMED EMAIL STATUS)
-- Admin Email:    vaibhavkumar8004400712@gmail.com
-- Admin Password: vaibhav#321
-- -------------------------------------------------------------------------
DO $$
DECLARE
  target_user_id UUID;
BEGIN
  -- Check if user already exists
  SELECT id INTO target_user_id FROM auth.users WHERE email = 'vaibhavkumar8004400712@gmail.com';

  IF target_user_id IS NULL THEN
    target_user_id := gen_random_uuid();

    -- Insert into auth.users with confirmed email and encrypted password
    INSERT INTO auth.users (
      id,
      instance_id,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      role,
      aud,
      confirmation_token
    ) VALUES (
      target_user_id,
      '00000000-0000-0000-0000-000000000000',
      'vaibhavkumar8004400712@gmail.com',
      crypt('vaibhav#321', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"],"role":"admin"}',
      '{"name":"Vaibhav Kumar (Principal / Admin)","role":"admin"}',
      now(),
      now(),
      'authenticated',
      'authenticated',
      encode(gen_random_bytes(32), 'hex')
    );

    -- Insert corresponding auth.identities record
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      target_user_id,
      target_user_id,
      format('{"sub":"%s","email":"%s"}', target_user_id, 'vaibhavkumar8004400712@gmail.com')::jsonb,
      'email',
      now(),
      now(),
      now()
    );

    RAISE NOTICE 'Admin user created successfully with ID: %', target_user_id;
  ELSE
    -- User exists: ensure password is set to vaibhav#321 and email is confirmed
    UPDATE auth.users
    SET 
      encrypted_password = crypt('vaibhav#321', gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      raw_app_meta_data = '{"provider":"email","providers":["email"],"role":"admin"}',
      raw_user_meta_data = '{"name":"Vaibhav Kumar (Principal / Admin)","role":"admin"}'
    WHERE id = target_user_id;

    RAISE NOTICE 'Existing admin user updated with new password and admin privileges.';
  END IF;
END $$;

-- -------------------------------------------------------------------------
-- PART 3: CREATE DYNAMIC NOTICES TABLE WITH REALTIME BROADCASTING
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

-- Grant permissions to public, authenticated, and service_role
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.notices TO anon, authenticated, service_role;

-- Enable Row Level Security (RLS)
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

-- Clean up any existing policies
DROP POLICY IF EXISTS "Allow public read for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public insert for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public update for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public delete for notices" ON public.notices;

-- Policies
CREATE POLICY "Allow public read for notices" 
ON public.notices FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Allow public insert for notices" 
ON public.notices FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Allow public update for notices" 
ON public.notices FOR UPDATE TO anon, authenticated USING (true);

CREATE POLICY "Allow public delete for notices" 
ON public.notices FOR DELETE TO anon, authenticated USING (true);

-- Enable Realtime for the notices table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'notices'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notices;
  END IF;
END $$;

-- Pre-seed initial notices if table is empty
INSERT INTO public.notices (title_en, title_hi, category, date, is_new, details_en, details_hi)
SELECT 
  'Admissions Open for Academic Session 2025-26 / 2026-27 (Nursery to Class 12)',
  'सत्र 2025-26 / 2026-27 हेतु प्रवेश प्रारंभ (नर्सरी से कक्षा 12वीं तक)',
  'admission',
  'March 2025 - Active',
  true,
  'Registrations are open for Nursery to Class 12. Submit the online form or visit the school office.',
  'नर्सरी से 12वीं कक्षा में प्रवेश हेतु फॉर्म उपलब्ध हैं। अभिभावक वेबसाइट पर ऑनलाइन फॉर्म भरें अथवा विद्यालय कार्यालय में संपर्क करें।'
WHERE NOT EXISTS (SELECT 1 FROM public.notices);

INSERT INTO public.notices (title_en, title_hi, category, date, is_new, details_en, details_hi)
SELECT 
  'Annual Examination Schedule & Practical Assessment Notification',
  'वार्षिक परीक्षा समय-सारणी एवं प्रयोगात्मक परीक्षा सूचना',
  'exam',
  'Official Notice',
  true,
  'Students of all classes are advised to collect their detailed date-sheet and admit cards.',
  'सभी छात्र-छात्राएं अपने कक्षाध्यापकों से विस्तृत परीक्षा समय-सारणी एवं प्रवेश पत्र प्राप्त करें।'
WHERE NOT EXISTS (SELECT 1 FROM public.notices WHERE category = 'exam');

-- -------------------------------------------------------------------------
-- PART 4: CREATE ENQUIRIES TABLE (IF NOT ALREADY CREATED)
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

GRANT ALL ON TABLE public.enquiries TO anon, authenticated, service_role;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert for enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Allow read for enquiries" ON public.enquiries;

CREATE POLICY "Allow public insert for enquiries" 
ON public.enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Allow read for enquiries" 
ON public.enquiries FOR SELECT TO anon, authenticated USING (true);

-- Enable Realtime for enquiries
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'enquiries'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.enquiries;
  END IF;
END $$;

-- -------------------------------------------------------------------------
-- PART 5: FORCE SCHEMA CACHE RELOAD
-- -------------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';

-- -------------------------------------------------------------------------
-- VERIFICATION QUERY
-- -------------------------------------------------------------------------
SELECT 'Admin User' as check_type, email, email_confirmed_at, raw_user_meta_data->>'role' as role 
FROM auth.users 
WHERE email = 'vaibhavkumar8004400712@gmail.com'
UNION ALL
SELECT 'Notices Table' as check_type, table_name, count(*)::text, 'ready'
FROM information_schema.tables 
WHERE table_name IN ('notices', 'enquiries')
GROUP BY table_name;
