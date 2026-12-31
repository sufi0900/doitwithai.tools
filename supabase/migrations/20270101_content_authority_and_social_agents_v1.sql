-- ContentGrit / Authority-First Social Strategist & Content Authority (CA/PCA) Schema v1
-- Follows supabase-postgres-best-practices: FK indexes, (select auth.uid()) RLS, single permissive policy per role/command

CREATE TABLE IF NOT EXISTS public.studio_social_platform_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  site_id uuid,
  site_scope_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'::uuid,
  platform_key text NOT NULL,
  goal text NOT NULL DEFAULT 'build_authority',
  setup_mode text NOT NULL DEFAULT 'scratch',
  handle_or_url text,
  profile_audit_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  platform_dna_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  feed_patterns_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  connected_snapshot_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_audited_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_studio_social_platform_profiles_scope UNIQUE (user_id, site_scope_id, platform_key)
);

CREATE INDEX IF NOT EXISTS idx_studio_social_platform_profiles_user_platform
  ON public.studio_social_platform_profiles (user_id, platform_key);

ALTER TABLE public.studio_social_platform_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "platform_profiles_owner_all" ON public.studio_social_platform_profiles;
CREATE POLICY "platform_profiles_owner_all"
  ON public.studio_social_platform_profiles
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- 2. Saved Elevated Post Idea Cards
CREATE TABLE IF NOT EXISTS public.studio_social_post_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  site_id uuid,
  platform_profile_id uuid REFERENCES public.studio_social_platform_profiles(id) ON DELETE SET NULL,
  platform_key text NOT NULL,
  source_kind text NOT NULL DEFAULT 'scratch',
  source_article_id text,
  source_keyword text,
  micro_topic text,
  elevated_title text NOT NULL,
  hook_preview text NOT NULL,
  sub_format text NOT NULL DEFAULT 'standard_post',
  video_style_mode text,
  pillar text,
  target_metric text,
  funnel_url text,
  altitude_rationale text,
  grit_provenance_token text,
  grit_effort_meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'idea' CHECK (status IN ('idea', 'drafted', 'published', 'dismissed')),
  draft_payload_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_studio_social_post_ideas_user_platform
  ON public.studio_social_post_ideas (user_id, platform_key, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_studio_social_post_ideas_profile_id
  ON public.studio_social_post_ideas (platform_profile_id);

ALTER TABLE public.studio_social_post_ideas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "post_ideas_owner_all" ON public.studio_social_post_ideas;
CREATE POLICY "post_ideas_owner_all"
  ON public.studio_social_post_ideas
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- 3. Private Verified Effort & Collaboration Audit Sessions (Owner-Only RLS)
CREATE TABLE IF NOT EXISTS public.grit_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  site_id uuid,
  platform text NOT NULL,
  mode text NOT NULL CHECK (mode IN ('mode_a', 'mode_b1', 'mode_b2', 'mode_c')),
  intake_source text NOT NULL,
  seed_topic text NOT NULL DEFAULT '',
  human_word_count integer NOT NULL DEFAULT 0,
  substantive_turns integer NOT NULL DEFAULT 0,
  active_research_mins numeric(6,2) NOT NULL DEFAULT 0,
  active_writing_mins numeric(6,2) NOT NULL DEFAULT 0,
  edit_delta numeric(5,4) NOT NULL DEFAULT 0,
  screenshot_audit_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  provenance_token_hash text,
  telemetry_meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_grit_sessions_user_created
  ON public.grit_sessions (user_id, created_at DESC);

ALTER TABLE public.grit_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "grit_sessions_owner_all" ON public.grit_sessions;
CREATE POLICY "grit_sessions_owner_all"
  ON public.grit_sessions
  FOR ALL
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- 4. Immutable Public Content Authority Proof Receipts
CREATE TABLE IF NOT EXISTS public.ca_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_code text UNIQUE NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_id uuid REFERENCES public.social_tracker_profiles(id) ON DELETE SET NULL,
  session_id uuid REFERENCES public.grit_sessions(id) ON DELETE SET NULL,
  platform text NOT NULL,
  content_format text NOT NULL DEFAULT 'post',
  title text NOT NULL,
  source_url text,
  content_hash text NOT NULL,
  simhash_64 text NOT NULL,
  verification_mode text NOT NULL CHECK (verification_mode IN ('mode_a', 'mode_b1', 'mode_b2', 'mode_c')),
  verification_tier text NOT NULL,
  ca_score smallint NOT NULL CHECK (ca_score BETWEEN 0 AND 100),
  score_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  effort_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  platform_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  tamper_status text NOT NULL DEFAULT 'verified' CHECK (tamper_status IN ('verified', 'modified_after_verification', 'unchecked')),
  is_public boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_hash_checked_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_ca_receipts_user_platform
  ON public.ca_receipts (user_id, platform, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ca_receipts_profile_created
  ON public.ca_receipts (profile_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ca_receipts_session_id
  ON public.ca_receipts (session_id);
CREATE INDEX IF NOT EXISTS idx_ca_receipts_content_hash
  ON public.ca_receipts (content_hash);

ALTER TABLE public.ca_receipts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ca_receipts_anon_select" ON public.ca_receipts;
CREATE POLICY "ca_receipts_anon_select"
  ON public.ca_receipts
  FOR SELECT
  TO anon
  USING (is_public = true);

DROP POLICY IF EXISTS "ca_receipts_auth_select" ON public.ca_receipts;
CREATE POLICY "ca_receipts_auth_select"
  ON public.ca_receipts
  FOR SELECT
  TO authenticated
  USING (is_public = true OR (select auth.uid()) = user_id);

DROP POLICY IF EXISTS "ca_receipts_auth_insert" ON public.ca_receipts;
CREATE POLICY "ca_receipts_auth_insert"
  ON public.ca_receipts
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "ca_receipts_auth_update" ON public.ca_receipts;
CREATE POLICY "ca_receipts_auth_update"
  ON public.ca_receipts
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "ca_receipts_auth_delete" ON public.ca_receipts;
CREATE POLICY "ca_receipts_auth_delete"
  ON public.ca_receipts
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- 5. Bayesian PCA Creator + Per-Platform + 2027-2028 Daily Effort Rollup
CREATE TABLE IF NOT EXISTS public.pca_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_id uuid REFERENCES public.social_tracker_profiles(id) ON DELETE SET NULL,
  handle text,
  pca_score numeric(5,2) NOT NULL DEFAULT 62.00,
  is_provisional boolean NOT NULL DEFAULT true,
  verified_works_count integer NOT NULL DEFAULT 0,
  verified_hours_total numeric(8,2) NOT NULL DEFAULT 0,
  verified_human_words_total integer NOT NULL DEFAULT 0,
  effort_streak_days integer NOT NULL DEFAULT 0,
  platform_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  daily_effort_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_public boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pca_profiles_profile_id
  ON public.pca_profiles (profile_id);
CREATE INDEX IF NOT EXISTS idx_pca_profiles_handle
  ON public.pca_profiles (handle);

ALTER TABLE public.pca_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pca_profiles_anon_select" ON public.pca_profiles;
CREATE POLICY "pca_profiles_anon_select"
  ON public.pca_profiles
  FOR SELECT
  TO anon
  USING (is_public = true);

DROP POLICY IF EXISTS "pca_profiles_auth_select" ON public.pca_profiles;
CREATE POLICY "pca_profiles_auth_select"
  ON public.pca_profiles
  FOR SELECT
  TO authenticated
  USING (is_public = true OR (select auth.uid()) = user_id);

DROP POLICY IF EXISTS "pca_profiles_auth_insert" ON public.pca_profiles;
CREATE POLICY "pca_profiles_auth_insert"
  ON public.pca_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "pca_profiles_auth_update" ON public.pca_profiles;
CREATE POLICY "pca_profiles_auth_update"
  ON public.pca_profiles
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "pca_profiles_auth_delete" ON public.pca_profiles;
CREATE POLICY "pca_profiles_auth_delete"
  ON public.pca_profiles
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

INSERT INTO public.pca_profiles (user_id, profile_id, handle, is_public)
SELECT p.user_id, p.id, p.handle, p.is_public
FROM public.social_tracker_profiles p
WHERE p.handle = 'sufian-mustafa'
ON CONFLICT (user_id) DO NOTHING;
