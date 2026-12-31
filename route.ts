import { and, desc, eq, gte, lt } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { z } from "zod";
import { getDb } from "@/db";
import { orders, trustedAccess } from "@/db/schema";
import { ownerRole, trustedEmail, json, sameOrigin } from "@/lib/owner";
import { localDay, statusList } from "@/lib/menu";
export const dynamic="force-dynamic";
export async function GET(){
  const role=await ownerRole();
  if(!role) return json({error:"Owner access required."},403);
  const start=Date.parse(localDay()+"T00:00:00+05:30");
  const rows=await getDb().select().from(orders).where(and(gte(orders.createdAt,start),lt(orders.createdAt,start+86400000))).orderBy(desc(orders.createdAt),desc(orders.number));
  return json({orders:rows.map(({requestKey,receiptHash,items,...rest})=>({...rest,items:JSON.parse(items)})),role,trusted:role==="owner"?await trustedEmail():undefined});
}
export async function PATCH(req:Request){
  if(!sameOrigin(req)||!await ownerRole()) return json({error:"Owner access required."},403);
  const parsed=z.object({number:z.string(),status:z.enum(statusList)}).safeParse(await req.json().catch(()=>null));
  if(!parsed.success) return json({error:"Choose a valid status."},400);
  const data=parsed.data;
  const row=await getDb().update(orders).set({status:data.status}).where(eq(orders.number,data.number)).returning({number:orders.number}).get();
  return row?json({ok:true}):json({error:"Order no longer exists."},404);
}
export async function PUT(req:Request){
  if(!sameOrigin(req)||await ownerRole()!=="owner") return json({error:"Only the owner can manage access."},403);
  const parsed=z.object({email:z.string()}).safeParse(await req.json().catch(()=>null));
  if(!parsed.success) return json({error:"Enter a sign-in email."},400);
  const data=parsed.data;
  const email=data.email.trim().toLowerCase();
  if(email.length>254||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return json({error:"Enter a valid sign-in email."},400);
  await getDb().insert(trustedAccess).values({slot:1,email}).onConflictDoUpdate({target:trustedAccess.slot,set:{email}});
  return json({ok:true});
}
export async function DELETE(req:Request){
  if(!sameOrigin(req)||await ownerRole()!=="owner") return json({error:"Only the owner can remove an order."},403);
  const parsed=z.object({number:z.string(),confirm:z.string()}).safeParse(await req.json().catch(()=>null));
  if(!parsed.success||parsed.data.confirm!==parsed.data.number) return json({error:"Confirm the order number."},400);
  const data=parsed.data;
  if(!/^HC-[A-F0-9]{12}$/.test(data.number)) return json({error:"Unknown order number."},400);
  await env.BUCKET!.delete("receipts/"+data.number);
  const row=await getDb().delete(orders).where(eq(orders.number,data.number)).returning({number:orders.number}).get();
  return row?json({ok:true}):json({error:"Order no longer exists."},404);
}
