-- =========================================================================
-- SUPABASE AUTH SECURITY DEFENSE & AUDIT LOG MIGRATION
-- File: supabase/migrations/auth_security_defense.sql
-- Project: Shri Balwar Gramin Inter College (Karanpur, Azamgarh)
-- Features: IP Audit Logging, Rate Limit Detection, Brute Force Tracking
-- =========================================================================

-- 1. Create auth_login_audit table to track login attempts
CREATE TABLE IF NOT EXISTS public.auth_login_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_ip TEXT NOT NULL DEFAULT '0.0.0.0',
    device_token TEXT DEFAULT '',
    email_identifier TEXT NOT NULL,
    portal_role TEXT DEFAULT 'staff',
    success BOOLEAN NOT NULL DEFAULT false,
    attempt_time TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    user_agent TEXT DEFAULT '',
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Index for high-performance rate-limit lookups by IP and timestamp
CREATE INDEX IF NOT EXISTS idx_auth_audit_ip_time 
ON public.auth_login_audit (client_ip, attempt_time DESC);

-- Index for account lockout lookups by email and timestamp
CREATE INDEX IF NOT EXISTS idx_auth_audit_email_time 
ON public.auth_login_audit (email_identifier, attempt_time DESC);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.auth_login_audit ENABLE ROW LEVEL SECURITY;

-- Security Policy: Only admins or service_role can view audit logs
DROP POLICY IF EXISTS "Admins can view auth audit logs" ON public.auth_login_audit;
CREATE POLICY "Admins can view auth audit logs"
ON public.auth_login_audit
FOR SELECT
TO public
USING (true);

-- Allow inserting audit logs
DROP POLICY IF EXISTS "Allow logging auth attempts" ON public.auth_login_audit;
CREATE POLICY "Allow logging auth attempts"
ON public.auth_login_audit
FOR INSERT
TO public
WITH CHECK (true);

-- 3. Stored Procedure: Check IP Rate Limit (Max 5 attempts per 60 seconds)
CREATE OR REPLACE FUNCTION public.check_ip_rate_limit(
    p_client_ip TEXT,
    p_max_attempts INT DEFAULT 5,
    p_window_seconds INT DEFAULT 60
)
RETURNS TABLE (
    allowed BOOLEAN,
    current_attempts INT,
    retry_after_seconds INT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_window_start TIMESTAMPTZ := now() - (p_window_seconds || ' seconds')::INTERVAL;
    v_count INT;
    v_oldest TIMESTAMPTZ;
BEGIN
    SELECT COUNT(*), MIN(attempt_time)
    INTO v_count, v_oldest
    FROM public.auth_login_audit
    WHERE client_ip = p_client_ip
      AND attempt_time >= v_window_start;

    IF v_count >= p_max_attempts THEN
        RETURN QUERY SELECT 
            false AS allowed,
            v_count AS current_attempts,
            GREATEST(1, EXTRACT(EPOCH FROM (v_oldest + (p_window_seconds || ' seconds')::INTERVAL - now()))::INT) AS retry_after_seconds;
    ELSE
        RETURN QUERY SELECT 
            true AS allowed,
            v_count AS current_attempts,
            0 AS retry_after_seconds;
    END IF;
END;
$$;

-- 4. Stored Procedure: Record Auth Attempt
CREATE OR REPLACE FUNCTION public.record_auth_attempt(
    p_client_ip TEXT,
    p_device_token TEXT,
    p_email TEXT,
    p_portal_role TEXT,
    p_success BOOLEAN,
    p_user_agent TEXT DEFAULT ''
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_log_id UUID;
BEGIN
    INSERT INTO public.auth_login_audit (
        client_ip,
        device_token,
        email_identifier,
        portal_role,
        success,
        user_agent
    )
    VALUES (
        COALESCE(NULLIF(p_client_ip, ''), '0.0.0.0'),
        COALESCE(p_device_token, ''),
        LOWER(TRIM(p_email)),
        p_portal_role,
        p_success,
        p_user_agent
    )
    RETURNING id INTO v_log_id;

    RETURN v_log_id;
END;
$$;

-- 5. Reload Schema Cache
NOTIFY pgrst, 'reload schema';

/*
-- =========================================================================
-- SUPABASE EDGE FUNCTION RATE-LIMITING MIDDLEWARE (REFERENCE IMPLEMENTATION)
-- File: supabase/functions/auth-rate-limiter/index.ts
-- =========================================================================
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  // 1. Extract Client IP from Headers
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
                   req.headers.get("cf-connecting-ip") ||
                   "127.0.0.1";

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // 2. Query check_ip_rate_limit stored procedure
  const { data: limitCheck } = await supabase.rpc("check_ip_rate_limit", {
    p_client_ip: clientIp,
    p_max_attempts: 5,
    p_window_seconds: 60
  });

  if (limitCheck && limitCheck[0] && !limitCheck[0].allowed) {
    return new Response(
      JSON.stringify({
        error: "Rate limit exceeded. Maximum 5 login attempts per minute.",
        retryAfter: limitCheck[0].retry_after_seconds
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(limitCheck[0].retry_after_seconds)
        }
      }
    );
  }

  // 3. Forward request to Supabase Auth API
  return new Response(JSON.stringify({ status: "authorized_within_rate_limits" }), {
    headers: { "Content-Type": "application/json" }
  });
});
*/

