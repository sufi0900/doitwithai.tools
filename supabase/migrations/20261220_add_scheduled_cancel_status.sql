ALTER TABLE public.studio_user_entitlements
  DROP CONSTRAINT IF EXISTS studio_user_entitlements_status_check;

ALTER TABLE public.studio_user_entitlements
  ADD CONSTRAINT studio_user_entitlements_status_check
  CHECK (
    status = ANY (
      ARRAY[
        'active'::text,
        'trialing'::text,
        'past_due'::text,
        'scheduled_cancel'::text,
        'unpaid'::text,
        'canceled'::text,
        'paused'::text,
        'suspended'::text
      ]
    )
  );
