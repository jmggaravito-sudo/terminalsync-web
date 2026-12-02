import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { describe,expect,it } from "vitest";
const source=(name:string)=>readFileSync(new URL(`../../supabase/migrations/${name}`,import.meta.url),"utf8");
const projector=source("0058_team_owner_approved_text_delivery.sql").match(/CREATE OR REPLACE FUNCTION public\._team_project_conversation_turn_v4\([\s\S]*?\n\$\$;/)![0];
const a="00000000-0000-4000-8000-00000000000a",b="00000000-0000-4000-8000-00000000000b",c="00000000-0000-4000-8000-00000000000c";
const space="10000000-0000-4000-8000-000000000001",rel="20000000-0000-4000-8000-000000000001",thread="30000000-0000-4000-8000-000000000001",turn="40000000-0000-4000-8000-000000000001";
describe("recipient projection SQL",()=>{
 it("uses real v4 authority, confirmed email, exact accepted relation and service-only execution",async()=>{
  const db=new PGlite();
  try{
   // Synthetic dependency tables; real v4 projector and new projection execute unchanged.
   await db.exec(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;
    CREATE SCHEMA auth;CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,email_confirmed_at timestamptz);
    INSERT INTO auth.users VALUES('${a}','owner@example.test',now()),('${b}','member@example.test',now()),('${c}','other@example.test',now());
    CREATE TABLE public.elig(user_id uuid PRIMARY KEY,eligible boolean);INSERT INTO public.elig VALUES('${a}',true),('${b}',true),('${c}',true);
    CREATE FUNCTION public.get_team_entitlement(p_user_id uuid) RETURNS TABLE(eligible boolean) LANGUAGE sql AS $$SELECT eligible FROM public.elig WHERE user_id=p_user_id$$;
    CREATE TABLE public.team_aliases(user_id uuid PRIMARY KEY,alias text);INSERT INTO public.team_aliases VALUES('${b}','member.test');
    CREATE TABLE public.team_shared_spaces(id uuid PRIMARY KEY,owner_user_id uuid,name text);
    CREATE TABLE public.team_space_invitations(id uuid PRIMARY KEY,space_id uuid,inviter_user_id uuid,invitee_user_id uuid,status text);
    CREATE TABLE public.team_space_conversation_threads(id uuid PRIMARY KEY,relationship_id uuid,space_id uuid,participant_user_id uuid);
    CREATE TABLE public.team_space_conversation_turns(id uuid PRIMARY KEY,thread_id uuid,status text,initiator_user_id uuid,recipient_user_id uuid,request_kind text,metadata jsonb,created_at timestamptz,responded_at timestamptz);
    INSERT INTO public.team_shared_spaces VALUES('${space}','${a}','Proyecto de prueba');
    INSERT INTO public.team_space_invitations VALUES('${rel}','${space}','${a}','${b}','accepted');
    INSERT INTO public.team_space_conversation_threads VALUES('${thread}','${rel}','${space}','${b}');
    INSERT INTO public.team_space_conversation_turns VALUES('${turn}','${thread}','accepted','${b}','${a}','context','{}',now(),now());`);
   await db.exec(projector);await db.exec(source("20261202041541_team_reviewed_text_recipient_projection.sql"));
   const get=async(uid=a)=>db.query(`SELECT * FROM public.team_reviewed_text_recipient_grants('${uid}','${thread}',ARRAY['${turn}']::uuid[])`);
   await db.exec("SET ROLE service_role");
   let rows=(await get()).rows;expect(rows).toHaveLength(1);
   expect(rows[0]).toMatchObject({recipient_email:"member@example.test",recipient_alias:"member.test",relationship_id:rel,turn_id:turn,space_id:space});
   expect((await get(b)).rows).toEqual([]);expect((await get(c)).rows).toEqual([]);
   await db.exec("RESET ROLE;SET ROLE authenticated");await expect(get()).rejects.toMatchObject({code:"42501"});
   await db.exec("RESET ROLE;SET ROLE anon");await expect(get()).rejects.toMatchObject({code:"42501"});
   await db.exec(`RESET ROLE;UPDATE auth.users SET email_confirmed_at=NULL WHERE id='${b}'`);expect((await get()).rows).toEqual([]);
   await db.exec(`UPDATE auth.users SET email_confirmed_at=now();UPDATE public.team_space_invitations SET status='revoked'`);expect((await get()).rows).toEqual([]);
   await db.exec(`UPDATE public.team_space_invitations SET status='accepted';UPDATE public.team_space_conversation_turns SET responded_at=now()-interval '24 hours'`);expect((await get()).rows).toEqual([]);
   await db.exec(`UPDATE public.team_space_conversation_turns SET responded_at=now();UPDATE public.elig SET eligible=false WHERE user_id='${b}'`);expect((await get()).rows).toEqual([]);
   await db.exec(`UPDATE public.elig SET eligible=true;UPDATE public.team_space_conversation_threads SET participant_user_id='${c}'`);expect((await get()).rows).toEqual([]);
  }finally{await db.close();}
 });
});
