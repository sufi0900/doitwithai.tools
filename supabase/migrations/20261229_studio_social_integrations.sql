-- Expand studio_site_integrations provider check constraint to support
-- direct social publishing connectors (Meta IG/FB, Threads, YouTube, TikTok, Bluesky, Pinterest, Reddit).

ALTER TABLE public.studio_site_integrations
  DROP CONSTRAINT IF EXISTS studio_site_integrations_provider_check;

ALTER TABLE public.studio_site_integrations
  ADD CONSTRAINT studio_site_integrations_provider_check
  CHECK (
    provider IN (
      'wordpress',
      'gsc',
      'linkedin',
      'x',
      'instagram',
      'facebook',
      'threads',
      'youtube',
      'tiktok',
      'bluesky',
      'pinterest',
      'reddit',
      'buffer',
      'metricool',
      'ghost',
      'webflow',
      'shopify',
      'webhook'
    )
  );
