-- =========================================================================
-- COMPLETE SUPABASE SETUP SCRIPT: ADMIN USER & REALTIME NOTICES TABLE
-- Project: Shri Balwar Gramin Inter College (Karanpur, Azamgarh)
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -------------------------------------------------------------------------
-- PART 1: SEED DEFAULT ADMIN USER (CONFIRMED EMAIL STATUS)
-- Admin Email:    vaibhavkumar8004400712@gmail.com
-- Admin Password: vaibhav#321
-- -------------------------------------------------------------------------
DO $$
DECLARE
  target_user_id UUID;
BEGIN
  SELECT id INTO target_user_id FROM auth.users WHERE email = 'vaibhavkumar8004400712@gmail.com';

  IF target_user_id IS NULL THEN
    target_user_id := gen_random_uuid();

    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      role, aud, confirmation_token
    ) VALUES (
      target_user_id, '00000000-0000-0000-0000-000000000000',
      'vaibhavkumar8004400712@gmail.com', crypt('vaibhav#321', gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"],"role":"admin"}',
      '{"name":"Vaibhav Kumar (Principal / Admin)","role":"admin"}',
      now(), now(), 'authenticated', 'authenticated', encode(gen_random_bytes(32), 'hex')
    );

    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
    ) VALUES (
      target_user_id, target_user_id,
      format('{"sub":"%s","email":"%s"}', target_user_id, 'vaibhavkumar8004400712@gmail.com')::jsonb,
      'email', now(), now(), now()
    );
  ELSE
    UPDATE auth.users
    SET 
      encrypted_password = crypt('vaibhav#321', gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      raw_app_meta_data = '{"provider":"email","providers":["email"],"role":"admin"}',
      raw_user_meta_data = '{"name":"Vaibhav Kumar (Principal / Admin)","role":"admin"}'
    WHERE id = target_user_id;
  END IF;
END $$;

-- -------------------------------------------------------------------------
-- PART 2: NOTICES TABLE (REALTIME)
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

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.notices TO anon, authenticated, service_role;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public insert for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public update for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public delete for notices" ON public.notices;

CREATE POLICY "Allow public read for notices" ON public.notices FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public insert for notices" ON public.notices FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow public update for notices" ON public.notices FOR UPDATE TO anon, authenticated USING (true);
CREATE POLICY "Allow public delete for notices" ON public.notices FOR DELETE TO anon, authenticated USING (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'notices'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notices;
  END IF;
END $$;

-- -------------------------------------------------------------------------
-- PART 3: ENQUIRIES TABLE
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

CREATE POLICY "Allow public insert for enquiries" ON public.enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow read for enquiries" ON public.enquiries FOR SELECT TO anon, authenticated USING (true);

-- -------------------------------------------------------------------------
-- PART 4: SCHEMA CACHE RELOAD
-- -------------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';
