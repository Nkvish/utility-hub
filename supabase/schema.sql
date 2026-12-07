-- ============================================================================
-- Everyday Utility Hub - Supabase PostgreSQL Schema & RLS Policies
-- Run this entire script in the Supabase SQL Editor (Dashboard -> SQL Editor)
-- ============================================================================

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))
);

CREATE INDEX IF NOT EXISTS idx_profiles_last_seen_at ON public.profiles (last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);

-- 2. TOOL USAGE LOGS TABLE
CREATE TABLE IF NOT EXISTS public.tool_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_email TEXT NOT NULL,
  tool_id TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_tool_usage_logs_created_at ON public.tool_usage_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tool_usage_logs_user_id ON public.tool_usage_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_tool_usage_logs_tool_id ON public.tool_usage_logs (tool_id);
CREATE INDEX IF NOT EXISTS idx_tool_usage_logs_category ON public.tool_usage_logs (category);

-- 3. HELPER FUNCTION: CHECK ADMIN ROLE WITHOUT RLS RECURSION
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- 4. AUTO-CREATE PROFILE ON NEW USER SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, created_at, last_seen_at, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    NOW(),
    NOW(),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 5. PREVENT NON-ADMIN USERS FROM ESCALATING THEIR OWN ROLE
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only administrators can change user roles.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_escalation();

-- 6. ENABLE ROW-LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tool_usage_logs ENABLE ROW LEVEL SECURITY;

-- 7. RLS POLICIES FOR `profiles`
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;
CREATE POLICY "Admins can read all profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Users can update own last_seen_at" ON public.profiles;
CREATE POLICY "Users can update own last_seen_at"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 8. RLS POLICIES FOR `tool_usage_logs`
DROP POLICY IF EXISTS "Users can insert own tool usage logs" ON public.tool_usage_logs;
CREATE POLICY "Users can insert own tool usage logs"
  ON public.tool_usage_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own tool usage logs" ON public.tool_usage_logs;
CREATE POLICY "Users can read own tool usage logs"
  ON public.tool_usage_logs
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can read all tool usage logs" ON public.tool_usage_logs;
CREATE POLICY "Admins can read all tool usage logs"
  ON public.tool_usage_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- 9. PUBLIC AGGREGATED TOOL USAGE COUNTS (NO PII EXPOSED)
CREATE OR REPLACE FUNCTION public.get_tool_usage_counts()
RETURNS TABLE (tool_id TEXT, usage_count BIGINT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT tool_id, COUNT(*)::BIGINT AS usage_count
  FROM public.tool_usage_logs
  GROUP BY tool_id
  ORDER BY usage_count DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_tool_usage_counts() TO anon, authenticated;

-- ============================================================================
-- OPTIONAL: PROMOTE YOUR FIRST ADMIN USER AFTER SIGNING UP
-- Replace 'admin@yourdomain.com' with your email and run:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@yourdomain.com';
-- ============================================================================
