import { beforeEach, describe, expect, it, vi } from "vitest";
const rpc=vi.hoisted(()=>vi.fn());
vi.mock("@/lib/teamMetadata",()=>({teamMetadataRpc:rpc}));
import { withReviewedTextRecipients } from "./teamReviewedTextRecipient";
import type { SafeConversationTurn } from "./teamConversationApi";
const uid="00000000-0000-4000-8000-000000000001";
const id="00000000-0000-4000-8000-000000000002";
const thread="00000000-0000-4000-8000-000000000003";
const space="00000000-0000-4000-8000-000000000004";
const rel="00000000-0000-4000-8000-000000000005";
const approved=new Date(Date.now()-60_000).toISOString();
const expiry=new Date(Date.parse(approved)+86_400_000).toISOString();
const turn:SafeConversationTurn={thread_id:thread,id,status:"accepted",request_kind:"context",metadata:{},created_at:approved,
 responded_at:approved,direction:"inbound",can_respond:false,can_deliver:true};
const grant={protocol:"team-reviewed-text-v1",thread_id:thread,turn_id:id,space_id:space,space_name:"Proyecto de prueba",relationship_id:rel,
 recipient_email:"member@example.test",recipient_alias:"member.test",approved_at:approved,approval_expires_at:expiry};
beforeEach(()=>rpc.mockReset());
describe("reviewed text recipient display projection",()=>{
 it("adds only allowlisted exact grant fields and passes only verified actor/thread/turns",async()=>{
  rpc.mockResolvedValue([{...grant,secret:"MUST_NOT_LEAK",recipient_user_id:"PRIVATE"}]);
  expect(await withReviewedTextRecipients(uid,[turn])).toEqual([{...turn,delivery_grant:grant}]);
  expect(rpc).toHaveBeenCalledExactlyOnceWith("team_reviewed_text_recipient_grants",{p_user_id:uid,p_thread_id:thread,p_turn_ids:[id]});
 });
 it("does not query recipient identity for pending/outbound/non-deliverable rows",async()=>{
  const row={...turn,status:"pending" as const,can_deliver:false,responded_at:null};
  expect(await withReviewedTextRecipients(uid,[row])).toEqual([row]);expect(rpc).not.toHaveBeenCalled();
 });
 it.each([
  {thread_id:rel},{turn_id:rel},{recipient_email:"bad\n@example.test"},{recipient_email:null},{recipient_alias:"bad..alias"},
  {protocol:"legacy"},{space_name:"https://private.example"},{space_id:"invalid"},{relationship_id:"invalid"},
  {approved_at:new Date(Date.parse(approved)-1).toISOString()},{approval_expires_at:approved},
  {approval_expires_at:new Date(Date.parse(expiry)+1).toISOString()},
 ])("denies sending on mismatched or unsafe grant %#",async patch=>{
  rpc.mockResolvedValue([{...grant,...patch}]);
  expect(await withReviewedTextRecipients(uid,[turn])).toEqual([{...turn,can_deliver:false,delivery_grant:null}]);
 });
 it("denies on unavailable migration, malformed or duplicate projections without blocking metadata",async()=>{
  for(const data of [null,{},[grant,grant],[{...grant,turn_id:rel}]]){
   rpc.mockResolvedValueOnce(data);
   expect((await withReviewedTextRecipients(uid,[turn]))[0].can_deliver).toBe(false);
  }
  rpc.mockRejectedValueOnce(new Error("PRIVATE DATABASE ERROR"));
  expect(await withReviewedTextRecipients(uid,[turn])).toEqual([{...turn,can_deliver:false,delivery_grant:null}]);
 });
 it("will not enrich a forged non-owner action shape",async()=>{
  expect((await withReviewedTextRecipients(uid,[{...turn,direction:"outbound"}]))[0].can_deliver).toBe(false);
  expect(rpc).not.toHaveBeenCalled();
 });
});
