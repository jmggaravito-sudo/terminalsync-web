-- Team fase 2 — SPEC A (#3528): índice del contexto compartido, SOLO metadatos
-- (categoría, título, fecha, hidden). Nunca contenido ni extractos. El dueño
-- escribe el índice completo de su espacio; el miembro aceptado lee solo las
-- filas visibles (hidden=false). Ambos deben seguir Team-eligibles en cada
-- lectura (re-validación en vivo, mismo criterio que #3528/#3543).

CREATE TABLE public.team_shared_context_index (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id uuid NOT NULL REFERENCES public.team_shared_spaces(id) ON DELETE CASCADE,
  category text NOT NULL,
  title text NOT NULL,
  item_updated_at timestamptz NOT NULL DEFAULT now(),
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT team_shared_context_index_space_fk
    FOREIGN KEY (space_id) REFERENCES public.team_shared_spaces(id) ON DELETE CASCADE,
  CONSTRAINT team_shared_context_index_category_ck
    CHECK (category IN ('folders','documents','notes','memory','recipes')),
  CONSTRAINT team_shared_context_index_title_ck
    CHECK (pg_catalog.octet_length(title) BETWEEN 1 AND 240),
  CONSTRAINT team_shared_context_index_unique
    UNIQUE (space_id, category, title)
);

CREATE INDEX team_shared_context_index_space_idx
  ON public.team_shared_context_index (space_id);

ALTER TABLE public.team_shared_context_index ENABLE ROW LEVEL SECURITY;

-- El dueño del espacio administra su índice completo (incluye hidden).
CREATE POLICY team_shared_context_index_owner_all
  ON public.team_shared_context_index
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.team_shared_spaces s
      WHERE s.id = team_shared_context_index.space_id
        AND s.owner_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.team_shared_spaces s
      WHERE s.id = team_shared_context_index.space_id
        AND s.owner_user_id = auth.uid()
    )
  );

-- El miembro aceptado solo LEE filas visibles (hidden=false).
CREATE POLICY team_shared_context_index_member_read
  ON public.team_shared_context_index
  FOR SELECT TO authenticated
  USING (
    team_shared_context_index.hidden = false
    AND EXISTS (
      SELECT 1 FROM public.team_space_invitations i
      WHERE i.space_id = team_shared_context_index.space_id
        AND i.invitee_user_id = auth.uid()
        AND i.status = 'accepted'
    )
    AND coalesce(
      (SELECT e.eligible FROM public.get_team_entitlement(auth.uid()) e LIMIT 1),
      false
    )
  );

-- Replace completo del índice: SOLO el dueño, ítems acotados, fail-closed.
CREATE OR REPLACE FUNCTION public.set_team_space_context_index_v1(
  p_user_id uuid,
  p_space_id uuid,
  p_items jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_item jsonb;
  v_category text;
  v_title text;
  v_updated timestamptz;
  v_hidden boolean;
BEGIN
  IF p_user_id IS NULL OR p_space_id IS NULL THEN
    RAISE EXCEPTION 'invalid context index';
  END IF;
  IF NOT coalesce(
    (SELECT e.eligible FROM public.get_team_entitlement(p_user_id) AS e LIMIT 1),
    false
  ) THEN
    RAISE EXCEPTION 'team entitlement required';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.team_shared_spaces s
    WHERE s.id = p_space_id AND s.owner_user_id = p_user_id
  ) THEN
    RETURN; -- no es el dueño: sin filas (el route traduce a 403)
  END IF;
  IF p_items IS NULL OR pg_catalog.jsonb_typeof(p_items) <> 'array'
     OR pg_catalog.jsonb_array_length(p_items) > 200 THEN
    RAISE EXCEPTION 'invalid context index items';
  END IF;

  DELETE FROM public.team_shared_context_index
    WHERE space_id = p_space_id;

  FOR v_item IN SELECT * FROM pg_catalog.jsonb_array_elements(p_items) LOOP
    v_category := v_item ->> 'category';
    v_title := v_item ->> 'title';
    v_updated := (v_item ->> 'item_updated_at')::timestamptz;
    v_hidden := pg_catalog.coalesce((v_item ->> 'hidden')::boolean, false);
    IF v_category IS NULL
       OR v_category NOT IN ('folders','documents','notes','memory','recipes')
       OR v_title IS NULL
       OR pg_catalog.octet_length(v_title) NOT BETWEEN 1 AND 240
       OR v_updated IS NULL
       OR v_hidden IS NULL THEN
      RAISE EXCEPTION 'invalid context index item';
    END IF;
    INSERT INTO public.team_shared_context_index (
      space_id, category, title, item_updated_at, hidden
    ) VALUES (
      p_space_id, v_category, v_title, v_updated, v_hidden
    ) ON CONFLICT (space_id, category, title) DO UPDATE
      SET item_updated_at = EXCLUDED.item_updated_at,
          hidden = EXCLUDED.hidden;
  END LOOP;
END;
$$;

-- Lectura: el dueño ve todo (incluye hidden); el miembro aceptado y
-- Team-eligible ve solo filas visibles. Cualquier otro caller: vacío.
CREATE OR REPLACE FUNCTION public.list_team_space_context_index_v1(
  p_user_id uuid,
  p_space_id uuid
)
RETURNS TABLE(category text, title text, item_updated_at timestamptz, hidden boolean)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT i.category, i.title, i.item_updated_at, i.hidden
  FROM public.team_shared_context_index i
  WHERE i.space_id = p_space_id
    AND (
      EXISTS (
        SELECT 1 FROM public.team_shared_spaces s
        WHERE s.id = i.space_id AND s.owner_user_id = p_user_id
      )
      OR (
        i.hidden = false
        AND EXISTS (
          SELECT 1 FROM public.team_space_invitations rel
          WHERE rel.space_id = i.space_id
            AND rel.invitee_user_id = p_user_id
            AND rel.status = 'accepted'
        )
        AND coalesce(
          (SELECT e.eligible FROM public.get_team_entitlement(p_user_id) e LIMIT 1),
          false
        )
      )
    )
  ORDER BY i.category, i.title;
$$;

REVOKE ALL ON FUNCTION public.set_team_space_context_index_v1(uuid, uuid, jsonb),
  public.list_team_space_context_index_v1(uuid, uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_team_space_context_index_v1(uuid, uuid, jsonb),
  public.list_team_space_context_index_v1(uuid, uuid)
  TO service_role;
