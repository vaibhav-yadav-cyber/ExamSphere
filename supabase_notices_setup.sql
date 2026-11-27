-- =========================================================================
-- COMPLETE SUPABASE NOTICES TABLE SETUP & REALTIME SYNC SCRIPT
-- Institution: Shri Balwar Gramin Inter College (Karanpur, Azamgarh)
-- =========================================================================

-- 1. Enable pgcrypto extension for UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Create notices table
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

-- 3. Grant schema and table permissions to anon, authenticated, and service_role
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.notices TO anon, authenticated, service_role;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

-- 5. Drop any existing policies on public.notices to prevent conflicts
DROP POLICY IF EXISTS "Allow public read for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public insert for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public update for notices" ON public.notices;
DROP POLICY IF EXISTS "Allow public delete for notices" ON public.notices;

-- 6. Re-create complete RLS Policies (SELECT, INSERT, UPDATE, DELETE)
CREATE POLICY "Allow public read for notices" 
ON public.notices FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Allow public insert for notices" 
ON public.notices FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Allow public update for notices" 
ON public.notices FOR UPDATE TO anon, authenticated USING (true);

CREATE POLICY "Allow public delete for notices" 
ON public.notices FOR DELETE TO anon, authenticated USING (true);

-- 7. Add table to Supabase Realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'notices'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notices;
  END IF;
END $$;

-- 8. Seed the 6 official school notices with valid UUIDs (Only if table is empty)
INSERT INTO public.notices (title_en, title_hi, category, date, is_new, details_en, details_hi)
SELECT 
  'Admissions Open for Academic Session 2025-26 / 2026-27 (Nursery to Class 12)',
  'सत्र 2025-26 / 2026-27 हेतु प्रवेश प्रारंभ (नर्सरी से कक्षा 12वीं तक)',
  'admission',
  'March 2025 - Active',
  true,
  'Registrations are now open for Nursery to Class 12. Parents and guardians can submit the online enquiry form or visit the school office in Karanpur between 8:00 AM and 2:00 PM on working days.',
  'नर्सरी से 12वीं कक्षा में प्रवेश हेतु फॉर्म उपलब्ध हैं। अभिभावक वेबसाइट पर ऑनलाइन फॉर्म भर सकते हैं अथवा कार्यदिवसों में सुबह 8 से दोपहर 2 बजे तक विद्यालय कार्यालय में संपर्क करें।'
WHERE NOT EXISTS (SELECT 1 FROM public.notices WHERE category = 'admission');

INSERT INTO public.notices (title_en, title_hi, category, date, is_new, details_en, details_hi)
SELECT 
  'Annual Examination Schedule & Practical Assessment Notification',
  'वार्षिक परीक्षा समय-सारणी एवं प्रयोगात्मक परीक्षा सूचना',
  'exam',
  'Official Notice',
  true,
  'Students of all classes are advised to collect their detailed date-sheet and admit cards from their respective class teachers. Board candidates must review practical exam schedules.',
  'सभी छात्र-छात्राएं अपनी कक्षाध्यापकों से विस्तृत परीक्षा समय-सारणी प्राप्त करें। बोर्ड परीक्षार्थी प्रयोगात्मक परीक्षाओं की तिथियों को ध्यानपूर्वक नोट कर लें।'
WHERE NOT EXISTS (SELECT 1 FROM public.notices WHERE category = 'exam');

INSERT INTO public.notices (title_en, title_hi, category, date, is_new, details_en, details_hi)
SELECT 
  'Parent-Teacher Meeting (PTM) & Student Progress Review',
  'अभिभावक-शिक्षक बैठक (PTM) एवं प्रगति समीक्षा',
  'circular',
  'Upcoming Saturday',
  false,
  'All parents and guardians are cordially invited to interact with teachers regarding their ward’s academic growth, attendance, and preparation.',
  'सभी अभिभावकों से अनुरोध है कि वे अपने बच्चों की प्रगति, उपस्थिति एवं परीक्षा तैयारियों की समीक्षा हेतु विद्यालय में उपस्थित हों।'
WHERE NOT EXISTS (SELECT 1 FROM public.notices WHERE title_en LIKE 'Parent-Teacher Meeting%');

INSERT INTO public.notices (title_en, title_hi, category, date, is_new, details_en, details_hi)
SELECT 
  'Notice on Summer / Winter Uniform & Morning Assembly Timings',
  'मौसम अनुसार विद्यालय गणवेश (यूनिफॉर्म) एवं प्रार्थना सभा समय',
  'circular',
  'Seasonal Circular',
  false,
  'All students must report in full, neat school uniform on time. Identity cards must be worn daily.',
  'समस्त छात्र-छात्राएं निर्धारित एवं स्वच्छ विद्यालय यूनिफॉर्म में समय से उपस्थित हों। परिचय पत्र (आईडी कार्ड) पहनना अनिवार्य है।'
WHERE NOT EXISTS (SELECT 1 FROM public.notices WHERE title_en LIKE 'Notice on Summer%');

INSERT INTO public.notices (title_en, title_hi, category, date, is_new, details_en, details_hi)
SELECT 
  'Upcoming Inter-Class Sports Meet & Cultural Celebrations',
  'आगामी अंतर-कक्षा खेलकूद प्रतियोगिता एवं सांस्कृतिक कार्यक्रम',
  'event',
  'School Calendar',
  false,
  'Students interested in running races, cricket, badminton, speech, and folk song competitions should register their names with the sports instructor.',
  'दौड़, क्रिकेट, बैडमिंटन, भाषण एवं लोकगीत प्रतियोगिताओं में भाग लेने वाले विद्यार्थी खेल शिक्षक के पास अपना नाम पंजीकृत कराएं।'
WHERE NOT EXISTS (SELECT 1 FROM public.notices WHERE category = 'event');

INSERT INTO public.notices (title_en, title_hi, category, date, is_new, details_en, details_hi)
SELECT 
  'Holiday Notification: Gazetted National & State Holidays',
  'अवकाश सूचना: राष्ट्रीय एवं राज्यीय राजपत्रित अवकाश',
  'holiday',
  'As Per Government Roster',
  false,
  'School remains closed on government declared holidays and festivals. Reopening schedules will be notified promptly.',
  'शासन द्वारा घोषित राजपत्रित अवकाशों एवं प्रमुख त्योहारों पर विद्यालय बंद रहेगा। अवकाश उपरांत कक्षाएं पूर्ववत संचालित होंगी।'
WHERE NOT EXISTS (SELECT 1 FROM public.notices WHERE category = 'holiday');

-- 9. Force Supabase PostgREST Schema Cache Reload
NOTIFY pgrst, 'reload schema';

-- 10. Verification: Output count and schema info
SELECT id, title_hi, category, created_at FROM public.notices ORDER BY created_at DESC;
