-- Phase 1: Canonical Versioned Brand Intelligence Profile (BrandProfileV2)
-- Extends existing studio_sites and studio_site_pages with zero new table sprawl
-- and preserves existing auth.uid() Row-Level Security policies.

ALTER TABLE public.studio_sites
  ADD COLUMN IF NOT EXISTS brand_profile_v2 jsonb,
  ADD COLUMN IF NOT EXISTS brand_profile_version integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS brand_profile_status text NOT NULL DEFAULT 'preliminary'
    CHECK (brand_profile_status IN ('preliminary', 'analyzing', 'ready', 'needs_review', 'partial')),
  ADD COLUMN IF NOT EXISTS brand_user_overrides jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.studio_site_pages
  ADD COLUMN IF NOT EXISTS offer_role text,
  ADD COLUMN IF NOT EXISTS cta_links jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS studio_site_pages_user_site_locale_idx
  ON public.studio_site_pages (user_id, site_id, locale, page_type)
  WHERE eligibility_status = 'eligible' AND page_type <> 'utility';
