-- Stage 2: Per-Site Studio Integrations (WordPress 1-Click Publish, Google Search Console, & Future CMS/Social Connectors)
-- All credentials are encrypted at rest with AES-256-GCM (STUDIO_KEY_VAULT_SECRET) before storage.

CREATE TABLE IF NOT EXISTS public.studio_site_integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  site_id uuid NOT NULL REFERENCES public.studio_sites(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (
    provider IN (
      'wordpress',
      'gsc',
      'linkedin',
      'x',
      'buffer',
      'metricool',
      'ghost',
      'webflow',
      'shopify',
      'webhook'
    )
  ),
  status text NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'disconnected', 'error')),
  account_label text NOT NULL DEFAULT '',
  site_url text NOT NULL DEFAULT '',
  encrypted_credentials text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, site_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_studio_site_integrations_user_site
  ON public.studio_site_integrations (user_id, site_id);

CREATE INDEX IF NOT EXISTS idx_studio_site_integrations_provider
  ON public.studio_site_integrations (user_id, provider);

ALTER TABLE public.studio_site_integrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own site integrations" ON public.studio_site_integrations;
CREATE POLICY "Users can view own site integrations"
  ON public.studio_site_integrations
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own site integrations" ON public.studio_site_integrations;
CREATE POLICY "Users can insert own site integrations"
  ON public.studio_site_integrations
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own site integrations" ON public.studio_site_integrations;
CREATE POLICY "Users can update own site integrations"
  ON public.studio_site_integrations
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own site integrations" ON public.studio_site_integrations;
CREATE POLICY "Users can delete own site integrations"
  ON public.studio_site_integrations
  FOR DELETE
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.touch_studio_site_integrations_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_studio_site_integrations_updated_at ON public.studio_site_integrations;
CREATE TRIGGER trg_studio_site_integrations_updated_at
  BEFORE UPDATE ON public.studio_site_integrations
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_studio_site_integrations_updated_at();
