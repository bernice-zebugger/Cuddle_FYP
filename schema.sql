-- schema.sql
-- Run this in your Supabase SQL editor. It drops tables first to ensure a clean slate and avoid "column does not exist" errors from previous partial setups.

DROP TABLE IF EXISTS public.comments CASCADE;
DROP TABLE IF EXISTS public.stanzas CASCADE;
DROP TABLE IF EXISTS public.poems CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 1. Profiles Table
CREATE TABLE public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text unique,
  bio text,
  avatar_url text,
  theme_prefs jsonb default '{"theme": "regency-light"}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Poems Table
CREATE TABLE public.poems (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  status text not null check (status in ('draft', 'public_draft', 'published')),
  cover_image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

ALTER TABLE public.poems ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public and public_draft poems are viewable by everyone." ON public.poems
  FOR SELECT USING (status IN ('published', 'public_draft') OR auth.uid() = author_id);
CREATE POLICY "Users can create poems." ON public.poems FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Users can update own poems." ON public.poems FOR UPDATE USING (auth.uid() = author_id);

-- 3. Stanzas Table
CREATE TABLE public.stanzas (
  id uuid default gen_random_uuid() primary key,
  poem_id uuid references public.poems(id) on delete cascade not null,
  author_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  order_index integer not null default 0,
  is_approved boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

ALTER TABLE public.stanzas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Viewable stanzas" ON public.stanzas
  FOR SELECT USING (is_approved = true OR auth.uid() = author_id OR auth.uid() IN (SELECT author_id FROM public.poems WHERE id = poem_id));
CREATE POLICY "Users can add stanzas to public drafts" ON public.stanzas
  FOR INSERT WITH CHECK (
    auth.uid() = author_id AND
    (EXISTS (SELECT 1 FROM public.poems WHERE id = poem_id AND status = 'public_draft') OR EXISTS (SELECT 1 FROM public.poems WHERE id = poem_id AND author_id = auth.uid()))
  );
CREATE POLICY "Modify stanzas" ON public.stanzas
  FOR UPDATE USING (
    auth.uid() IN (SELECT author_id FROM public.poems WHERE id = public.stanzas.poem_id) OR (auth.uid() = author_id AND is_approved = false)
  );
CREATE POLICY "Delete stanzas" ON public.stanzas
  FOR DELETE USING (
    auth.uid() IN (SELECT author_id FROM public.poems WHERE id = public.stanzas.poem_id) OR auth.uid() = author_id
  );

-- 4. Comments Table
CREATE TABLE public.comments (
  id uuid default gen_random_uuid() primary key,
  stanza_id uuid references public.stanzas(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Comments are viewable by everyone" ON public.comments FOR SELECT USING (true);
CREATE POLICY "Users can insert comments" ON public.comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own comments" ON public.comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON public.comments FOR DELETE USING (auth.uid() = user_id);
