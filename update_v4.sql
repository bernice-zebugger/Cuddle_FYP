-- UPDATE V4: Ensure genre and banner_image_url columns exist 

ALTER TABLE poems ADD COLUMN IF NOT EXISTS genre TEXT;
ALTER TABLE poems ADD COLUMN IF NOT EXISTS tags TEXT[];
ALTER TABLE poems ADD COLUMN IF NOT EXISTS banner_image_url TEXT;

-- The ALTER TABLE commands above will automatically trigger a schema cache refresh in Supabase.
