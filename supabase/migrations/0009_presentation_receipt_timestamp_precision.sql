-- Epoch-scale high-resolution client timestamps exceed the useful precision of float4.
ALTER TABLE public.presentation_receipts
  ALTER COLUMN client_monotonic_timestamp TYPE double precision
  USING client_monotonic_timestamp::double precision;

COMMENT ON COLUMN public.presentation_receipts.client_monotonic_timestamp IS
  'Epoch-scale high-resolution client presentation timestamp. Double precision preserves sub-second ordering.';
