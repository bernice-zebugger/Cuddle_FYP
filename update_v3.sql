-- V3 EXPANSION FIXES: The Grand Fixer
-- This file forces the system to recognize columns and forcibly enables Image Uploading!

-- 1. Ensure columns exist (in case V2 wasn't run)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS music_url text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cover_image_url text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text;

-- 2. Force the cache reload safely by granting schema privileges briefly
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 3. IRONCLAD BUCKET CREATION & POLICIES FOR IMAGE UPLOADS
-- Ensure buckets exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('covers', 'covers', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop existing policies just to make sure we don't conflict
DROP POLICY IF EXISTS "Public avatars" ON storage.objects;
DROP POLICY IF EXISTS "Auth upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Public covers" ON storage.objects;
DROP POLICY IF EXISTS "Auth upload covers" ON storage.objects;

-- Create ultra-permissive Policies for Authenticated Uploaders
CREATE POLICY "Public avatars" ON storage.objects FOR SELECT TO public USING (bucket_id = 'avatars');
CREATE POLICY "Auth upload avatars" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Public covers" ON storage.objects FOR SELECT TO public USING (bucket_id = 'covers');
CREATE POLICY "Auth upload covers" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'covers');
