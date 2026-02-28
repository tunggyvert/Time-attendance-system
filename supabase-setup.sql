-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- TABLE 1: profiles
--   เก็บข้อมูลเพิ่มเติมของ User ที่สมัครผ่าน Supabase Auth
--   id ต้องตรงกับ auth.users.id เสมอ
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL DEFAULT '',
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  department  TEXT DEFAULT '',
  avatar_url  TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Auto-create profile row when a new user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();


-- TABLE 2: office_locations
--   กำหนดพิกัดออฟฟิศที่ใช้ตรวจสอบ GPS
CREATE TABLE IF NOT EXISTS office_locations (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name            TEXT NOT NULL DEFAULT 'Main Office',
  latitude        FLOAT8 NOT NULL,
  longitude       FLOAT8 NOT NULL,
  radius_meters   INT NOT NULL DEFAULT 200,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- Example data
INSERT INTO office_locations (name, latitude, longitude, radius_meters)
VALUES ('Main Office', 13.7563, 100.5018, 200)   -- Bangkok (แก้ตามออฟฟิศจริง)
ON CONFLICT DO NOTHING;


-- TABLE 3: time_logs  (เพิ่มจากของเดิม)
--   เก็บประวัติการลงเวลา — เพิ่ม user_id, check_out, status
DROP TABLE IF EXISTS time_logs CASCADE;

CREATE TABLE time_logs (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID REFERENCES profiles (id) ON DELETE SET NULL,
  employee_name   TEXT NOT NULL,           -- fallback เมื่อไม่มี user_id
  timestamp       TIMESTAMPTZ DEFAULT now(),
  shift_type      TEXT NOT NULL,           -- เช้า / กลางวัน / บ่าย / เย็น
  latitude        FLOAT8 NOT NULL,
  longitude       FLOAT8 NOT NULL,
  photo_url       TEXT NOT NULL,
  check_out_at    TIMESTAMPTZ,          
  status          TEXT NOT NULL DEFAULT 'checked_in'
                      CHECK (status IN ('checked_in', 'checked_out'))
);

CREATE INDEX IF NOT EXISTS idx_time_logs_user_id   ON time_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_time_logs_timestamp  ON time_logs (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_time_logs_status     ON time_logs (status);


-- ================================================================
-- ROW LEVEL SECURITY (RLS)
-- ================================================================

-- ---- ฟังก์ชันตรวจสอบ role แบบ SECURITY DEFINER----
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ลบ policies เก่าก่อน (ถ้ามี) แล้วสร้างใหม่
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

-- ผู้ใช้ดูและแก้ไขตัวเองได้
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Admin ดูทุก profile ได้ 
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (public.get_my_role() = 'admin');

-- ---- office_locations ----
ALTER TABLE office_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read office locations" ON office_locations;
DROP POLICY IF EXISTS "Admins can manage office locations" ON office_locations;

CREATE POLICY "Anyone can read office locations"
  ON office_locations FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage office locations"
  ON office_locations FOR ALL
  USING (public.get_my_role() = 'admin');

-- ---- time_logs ----
ALTER TABLE time_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own logs" ON time_logs;
DROP POLICY IF EXISTS "Users can insert own logs" ON time_logs;
DROP POLICY IF EXISTS "Users can update own logs" ON time_logs;
DROP POLICY IF EXISTS "Admins can view all logs" ON time_logs;
DROP POLICY IF EXISTS "Admins can delete logs" ON time_logs;

-- เปิดให้ทุกคน insert/select/update ได้ 
CREATE POLICY "Allow all for authenticated" ON time_logs FOR ALL USING (true) WITH CHECK (true);


-- ================================================================
-- PROMOTE USER TO ADMIN (รันด้วยมือใน Supabase SQL Editor)
-- แทนที่ 'your-email@example.com' ด้วย email ของคุณ
-- ================================================================
-- UPDATE profiles
-- SET role = 'admin'
-- WHERE id = (SELECT id FROM auth.users WHERE email = 'your-email@example.com');
