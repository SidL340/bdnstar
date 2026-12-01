-- ============================================================================
-- Bright Star Youth Club (ब्राइट स्टार युवा क्लब) - Supabase PostgreSQL Schema
-- Brindaban Municipality Ward No. 1, Rautahat District, Nepal
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. site_settings (Single-row global configuration controlled from Admin)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  club_name_np TEXT NOT NULL DEFAULT 'ब्राइट स्टार युवा क्लब',
  tagline_np TEXT NOT NULL DEFAULT 'युवा एकता, सामाजिक रूपान्तरण र समृद्ध समुदायको निर्माण',
  address_np TEXT NOT NULL DEFAULT 'वृन्दावन नगरपालिका वडा नं. १, रौतहट',
  ward_no_np TEXT NOT NULL DEFAULT 'वडा नं. १',
  district_np TEXT NOT NULL DEFAULT 'रौतहट जिल्ला, मधेश प्रदेश, नेपाल',
  phone TEXT NOT NULL DEFAULT '+977-9800000000',
  email TEXT NOT NULL DEFAULT 'info@brightstaryouthclub.com.np',
  map_embed_url TEXT NOT NULL DEFAULT '',
  hero_title_np TEXT NOT NULL DEFAULT 'ब्राइट स्टार युवा क्लबमा यहाँहरूलाई हार्दिक स्वागत छ',
  hero_subtitle_np TEXT NOT NULL DEFAULT 'वृन्दावन नगरपालिका वडा नं. १, रौतहटको सामाजिक, शैक्षिक, खेलकुद तथा सामुदायिक विकासमा समर्पित सक्रिय युवा संस्था।',
  hero_image_url TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  about_title_np TEXT NOT NULL DEFAULT 'हाम्रो बारेमा',
  about_text_np TEXT NOT NULL DEFAULT '',
  mission_np TEXT NOT NULL DEFAULT '',
  vision_np TEXT NOT NULL DEFAULT '',
  bidhan_pdf_url TEXT NOT NULL DEFAULT '',
  facebook_page_url TEXT NOT NULL DEFAULT 'https://www.facebook.com/brightstaryouthclub',
  footer_text_np TEXT NOT NULL DEFAULT '© २०८३ ब्राइट स्टार युवा क्लब, वृन्दावन नगरपालिका वडा नं. १, रौतहट। सर्वाधिकार सुरक्षित।',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. membership_types (Kinds of membership)
CREATE TABLE IF NOT EXISTS public.membership_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_np TEXT NOT NULL,
  fee_amount_np TEXT NOT NULL,
  duration_np TEXT NOT NULL,
  benefits_np JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. members (Registrations & approved members)
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id TEXT UNIQUE,
  full_name_np TEXT NOT NULL,
  father_name_np TEXT NOT NULL,
  dob TEXT NOT NULL, -- YYYY-MM-DD (acts as member portal password)
  gender_np TEXT NOT NULL,
  address_np TEXT NOT NULL,
  ward_no_np TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  blood_group TEXT DEFAULT '',
  occupation_np TEXT DEFAULT '',
  citizenship_no TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  membership_type_id UUID REFERENCES public.membership_types(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  joined_date_bs TEXT DEFAULT '',
  valid_until_bs TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_members_status ON public.members(status);
CREATE INDEX IF NOT EXISTS idx_members_membership_id ON public.members(membership_id);

-- 4. committee_members (Current executive committee & previous members)
CREATE TABLE IF NOT EXISTS public.committee_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name_np TEXT NOT NULL,
  designation_np TEXT NOT NULL,
  tenure_bs TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'current' CHECK (category IN ('current', 'previous')),
  phone TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  bio_np TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_committee_category ON public.committee_members(category, display_order);

-- 5. events (Upcoming & completed events)
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_np TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description_np TEXT NOT NULL,
  event_date_bs TEXT NOT NULL,
  location_np TEXT NOT NULL,
  cover_image_url TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status, is_featured);

-- 6. works (Club social works & projects)
CREATE TABLE IF NOT EXISTS public.works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_np TEXT NOT NULL,
  category_np TEXT NOT NULL CHECK (category_np IN ('शिक्षा', 'स्वास्थ्य', 'खेलकुद', 'सरसफाइ', 'वातावरण संरक्षण', 'सामाजिक सेवा')),
  description_np TEXT NOT NULL,
  impact_stats_np TEXT DEFAULT '',
  date_bs TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_works_published ON public.works(is_published, category_np);

-- 7. gallery_albums & gallery_photos
CREATE TABLE IF NOT EXISTS public.gallery_albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_np TEXT NOT NULL,
  description_np TEXT DEFAULT '',
  event_date_bs TEXT NOT NULL,
  cover_image_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gallery_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES public.gallery_albums(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption_np TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_photos_album ON public.gallery_photos(album_id, display_order);

-- 8. notices (Updates & official notices)
CREATE TABLE IF NOT EXISTS public.notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_np TEXT NOT NULL,
  content_np TEXT NOT NULL,
  notice_type_np TEXT NOT NULL DEFAULT 'सूचना' CHECK (notice_type_np IN ('सूचना', 'जरुरी सूचना', 'प्रेस विज्ञप्ति')),
  attachment_url TEXT DEFAULT '',
  published_date_bs TEXT NOT NULL,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notices_published ON public.notices(is_published, is_pinned);

-- 9. meetings (Club meetings & decisions)
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_no_np TEXT NOT NULL,
  title_np TEXT NOT NULL,
  meeting_date_bs TEXT NOT NULL,
  location_np TEXT NOT NULL,
  agenda_np TEXT NOT NULL,
  decisions_np TEXT NOT NULL,
  attachment_url TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. testimonials (Messages & testimonials)
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_name_np TEXT NOT NULL,
  designation_org_np TEXT NOT NULL,
  message_np TEXT NOT NULL,
  photo_url TEXT DEFAULT '',
  is_approved BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. bidhan_sections (Club constitution chapters/articles)
CREATE TABLE IF NOT EXISTS public.bidhan_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_no_np TEXT NOT NULL,
  title_np TEXT NOT NULL,
  content_np TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. facebook_posts (Admin-controlled Facebook page feed & posts)
CREATE TABLE IF NOT EXISTS public.facebook_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_np TEXT NOT NULL,
  post_url TEXT NOT NULL,
  embed_code TEXT DEFAULT '',
  summary_np TEXT NOT NULL,
  posted_date_bs TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. contact_queries (Visitor messages & admin email replies)
CREATE TABLE IF NOT EXISTS public.contact_queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name_np TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  subject_np TEXT NOT NULL,
  message_np TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  admin_reply_np TEXT DEFAULT '',
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.works ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bidhan_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facebook_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_queries ENABLE ROW LEVEL SECURITY;

-- Public Read Policies for published content
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Public read active membership_types" ON public.membership_types FOR SELECT USING (is_active = true);
CREATE POLICY "Public read committee_members" ON public.committee_members FOR SELECT USING (true);
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Public read published works" ON public.works FOR SELECT USING (is_published = true);
CREATE POLICY "Public read gallery_albums" ON public.gallery_albums FOR SELECT USING (true);
CREATE POLICY "Public read gallery_photos" ON public.gallery_photos FOR SELECT USING (true);
CREATE POLICY "Public read published notices" ON public.notices FOR SELECT USING (is_published = true);
CREATE POLICY "Public read published meetings" ON public.meetings FOR SELECT USING (is_published = true);
CREATE POLICY "Public read approved testimonials" ON public.testimonials FOR SELECT USING (is_approved = true);
CREATE POLICY "Public read bidhan_sections" ON public.bidhan_sections FOR SELECT USING (true);
CREATE POLICY "Public read facebook_posts" ON public.facebook_posts FOR SELECT USING (true);

-- Public Insert Policies (Registration & Contact Form)
CREATE POLICY "Public insert pending members" ON public.members
  FOR INSERT WITH CHECK (status = 'pending' AND membership_id IS NULL);
CREATE POLICY "Public insert contact_queries" ON public.contact_queries
  FOR INSERT WITH CHECK (is_read = false);

-- Authenticated Admin Full Access Policies
CREATE POLICY "Admin full access site_settings" ON public.site_settings
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access membership_types" ON public.membership_types
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access members" ON public.members
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access committee_members" ON public.committee_members
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access events" ON public.events
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access works" ON public.works
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access gallery_albums" ON public.gallery_albums
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access gallery_photos" ON public.gallery_photos
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access notices" ON public.notices
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access meetings" ON public.meetings
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access testimonials" ON public.testimonials
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access bidhan_sections" ON public.bidhan_sections
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access facebook_posts" ON public.facebook_posts
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access contact_queries" ON public.contact_queries
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================================
-- STORAGE BUCKETS & POLICIES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('gallery', 'gallery', true),
  ('members', 'members', true),
  ('documents', 'documents', true),
  ('general', 'general', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE POLICY "Public read storage objects"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('gallery', 'members', 'documents', 'general'));

CREATE POLICY "Admin upload storage objects"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('gallery', 'members', 'documents', 'general'));

CREATE POLICY "Admin update storage objects"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('gallery', 'members', 'documents', 'general'));

CREATE POLICY "Admin delete storage objects"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id IN ('gallery', 'members', 'documents', 'general'));
