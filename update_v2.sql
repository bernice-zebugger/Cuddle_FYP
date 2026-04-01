-- Run this in your Supabase SQL editor to upgrade your project to V2!

-- 1. Add fields to existing tables
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS music_url text;
ALTER TABLE public.poems ADD COLUMN IF NOT EXISTS genre text DEFAULT 'free verse';
ALTER TABLE public.poems ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cover_image_url text;

-- 2. Create Storage Buckets for Images
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('covers', 'covers', true),
  ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Set Public Access Policies for Images
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id IN ('covers', 'avatars') );

CREATE POLICY "Auth Uploads" 
ON storage.objects FOR INSERT 
WITH CHECK ( auth.role() = 'authenticated' );

CREATE POLICY "Auth Updates" 
ON storage.objects FOR UPDATE 
USING ( auth.role() = 'authenticated' );
