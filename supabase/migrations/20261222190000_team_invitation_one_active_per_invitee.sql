-- Un mismo espacio no se puede compartir dos veces con la misma cuenta
-- (JM 2026-12-22). El índice original solo cubría status='pending': tras
-- ACEPTAR, el dueño podía invitar de nuevo al mismo alias y quedaban DOS
-- invitaciones accepted del mismo (space_id, invitee_user_id) — el receptor
-- veía la tarjeta duplicada ("Smoke A 20261026" ×2, space 444c5247).
--
-- 1) Resolver duplicados existentes: por cada (space_id, invitee_user_id)
--    queda SOLO la invitación accepted más reciente; las demás pasan a
--    revoked (historial preservado, el receptor deja de verlas al refrescar).
-- 2) La unicidad pasa a cubrir pending+accepted. La anterior (pending-only)
--    queda reemplazada. Con ON CONFLICT DO NOTHING en invite_team_alias, un
--    re-compartido ahora no-op silencioso — consistente con el diseño
--    anti-oráculo del RPC (indistinguible para el invitador).

WITH ranked AS (
  SELECT id,
         pg_catalog.row_number() OVER (
           PARTITION BY space_id, invitee_user_id
           ORDER BY responded_at DESC NULLS LAST, created_at DESC
         ) AS rn
  FROM public.team_space_invitations
  WHERE status = 'accepted'
)
UPDATE public.team_space_invitations
SET status = 'revoked', responded_at = coalesce(responded_at, now())
WHERE status = 'accepted' AND id IN (SELECT id FROM ranked WHERE rn > 1);

DROP INDEX IF EXISTS public.team_space_invitations_one_pending_idx;
CREATE UNIQUE INDEX IF NOT EXISTS team_space_invitations_one_active_per_invitee_idx
  ON public.team_space_invitations(space_id, invitee_user_id)
  WHERE status IN ('pending', 'accepted');
