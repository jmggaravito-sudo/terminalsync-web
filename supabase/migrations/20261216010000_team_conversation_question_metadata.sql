-- Team fase 2 (#3528 PR3-bis): the request turn gains ONE bounded, plain-text
-- question so the responder knows what is being asked. Still not a payload
-- channel: a single string, ≤ 2000 characters, no NUL, trimmed; the manifest
-- hash keeps describing the approved (context) response and no documents or
-- context ever travel with the request. The itemCount slot keeps its exact
-- previous rules; the CHECK constraint on the table picks up this widened
-- function automatically for future writes (every existing row is a subset).

CREATE OR REPLACE FUNCTION public._team_is_safe_conversation_metadata_v3(
  p_metadata jsonb
)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
STRICT
SET search_path = ''
AS $$
  SELECT
    pg_catalog.jsonb_typeof(p_metadata) = 'object'
    AND pg_catalog.octet_length(p_metadata::text) <= 2400
    AND p_metadata - 'itemCount' - 'question' = '{}'::jsonb
    AND (
      NOT p_metadata ? 'itemCount'
      OR (
        pg_catalog.jsonb_typeof(p_metadata -> 'itemCount') = 'number'
        AND (p_metadata ->> 'itemCount')::numeric BETWEEN 0 AND 1000000
        AND pg_catalog.trunc((p_metadata ->> 'itemCount')::numeric) = (p_metadata ->> 'itemCount')::numeric
      )
    )
    AND (
      NOT p_metadata ? 'question'
      OR (
        pg_catalog.jsonb_typeof(p_metadata -> 'question') = 'string'
        AND pg_catalog.length(p_metadata ->> 'question') BETWEEN 1 AND 2000
        AND pg_catalog.btrim(p_metadata ->> 'question') = p_metadata ->> 'question'
        AND pg_catalog.strpos(p_metadata ->> 'question', pg_catalog.chr(0)) = 0
      )
    )
$$;

REVOKE ALL ON FUNCTION public._team_is_safe_conversation_metadata_v3(jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public._team_is_safe_conversation_metadata_v3(jsonb)
  TO service_role;
