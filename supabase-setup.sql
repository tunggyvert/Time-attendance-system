-- 1. Create the time_logs table
CREATE TABLE IF NOT EXISTS time_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_name TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT now(),
  shift_type TEXT NOT NULL,
  latitude FLOAT8 NOT NULL,
  longitude FLOAT8 NOT NULL,
  photo_url TEXT NOT NULL
);

-- 2. Enable Row Level Security (public read/write for simplicity)
ALTER TABLE time_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select" ON time_logs FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON time_logs FOR INSERT WITH CHECK (true);

-- 3. Create the "avatars" storage bucket
-- Go to: Supabase Dashboard → Storage → New Bucket
-- Name: avatars
-- Public: ON (so photo URLs are accessible)

-- CREATE TABLE users (
--   user_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
--   email TEXT NOT NULL,
--   password TEXT NOT NULL
-- )
