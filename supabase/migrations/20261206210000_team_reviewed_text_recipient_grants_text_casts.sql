-- Display projection for an exact owner-approved text destination. This is NOT
-- a publish capability: the existing writer rechecks all authority at send time.
-- Fix: RETURN QUERY requires exact column types; auth.users.email is varchar(255)
-- and team_aliases.alias is citext, so both must be cast to the declared text
-- columns (production PostgreSQL raised 42804; PGlite tests passed because their
-- synthetic auth.users.email was TEXT).
CREATE OR REPLACE FUNCTION public.team_reviewed_text_recipient_grants(
  p_user_id uuid, p_thread_id uuid, p_turn_ids uuid[]
)
RETURNS TABLE(protocol text,thread_id uuid,turn_id uuid,space_id uuid,space_name text,
  relationship_id uuid,recipient_email text,recipient_alias text,approved_at timestamptz,
  approval_expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_id uuid; v_projection record;
BEGIN
  IF p_user_id IS NULL OR p_thread_id IS NULL OR p_turn_ids IS NULL
    OR pg_catalog.cardinality(p_turn_ids) NOT BETWEEN 1 AND 50 THEN RETURN; END IF;
  FOR v_id IN SELECT DISTINCT u.id FROM pg_catalog.unnest(p_turn_ids) AS u(id) ORDER BY u.id LOOP
    -- Reuse the canonical v4 relationship -> thread -> turn lock ordering and
    -- source-owner/accepted/member-origin authorization, never legacy IDs.
    SELECT * INTO v_projection FROM public._team_project_conversation_turn_v4(p_user_id,p_thread_id,v_id);
    IF NOT FOUND OR v_projection.can_deliver IS DISTINCT FROM true THEN CONTINUE; END IF;
    RETURN QUERY
      SELECT 'team-reviewed-text-v1'::text, th.id,t.id,s.id,s.name::text,i.id,u.email::text,
        a.alias::text,
        t.responded_at,t.responded_at + interval '24 hours'
      FROM public.team_space_conversation_threads th
      JOIN public.team_space_conversation_turns t ON t.thread_id=th.id AND t.id=v_id
      JOIN public.team_shared_spaces s ON s.id=th.space_id
      JOIN public.team_space_invitations i ON i.id=th.relationship_id
      JOIN auth.users u ON u.id=t.initiator_user_id AND u.email_confirmed_at IS NOT NULL
      LEFT JOIN public.team_aliases a ON a.user_id=u.id
      WHERE th.id=p_thread_id AND s.owner_user_id=p_user_id
        AND i.space_id=s.id AND i.inviter_user_id=p_user_id
        AND i.invitee_user_id=th.participant_user_id AND i.status='accepted'
        AND t.status='accepted' AND t.recipient_user_id=p_user_id
        AND t.initiator_user_id=th.participant_user_id
        AND t.responded_at <= pg_catalog.clock_timestamp()
        AND t.responded_at + interval '24 hours' > pg_catalog.clock_timestamp()
        AND coalesce((SELECT e.eligible FROM public.get_team_entitlement(p_user_id) e LIMIT 1),false)
        AND coalesce((SELECT e.eligible FROM public.get_team_entitlement(u.id) e LIMIT 1),false);
  END LOOP;
END;
$$;
REVOKE ALL ON FUNCTION public.team_reviewed_text_recipient_grants(uuid,uuid,uuid[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.team_reviewed_text_recipient_grants(uuid,uuid,uuid[]) TO service_role;
