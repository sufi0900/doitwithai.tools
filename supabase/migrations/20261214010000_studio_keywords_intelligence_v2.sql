-- Keyword Intelligence V2: Additive columns on studio_keywords for source tracking,
-- Brand-DNA relevance scoring, merged secondary variants, CSV volume, GSC metrics, and cannibalization.

ALTER TABLE public.studio_keywords
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'ai',
  ADD COLUMN IF NOT EXISTS action_type text NOT NULL DEFAULT 'new_opportunity',
  ADD COLUMN IF NOT EXISTS secondary_keywords jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS brand_fit_score integer,
  ADD COLUMN IF NOT EXISTS search_volume integer,
  ADD COLUMN IF NOT EXISTS gsc_clicks integer,
  ADD COLUMN IF NOT EXISTS gsc_impressions integer,
  ADD COLUMN IF NOT EXISTS gsc_ctr numeric,
  ADD COLUMN IF NOT EXISTS gsc_position numeric,
  ADD COLUMN IF NOT EXISTS competing_urls jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_studio_keywords_user_site_action
  ON public.studio_keywords (user_id, site_id, action_type);

CREATE INDEX IF NOT EXISTS idx_studio_keywords_user_site_source
  ON public.studio_keywords (user_id, site_id, source);
