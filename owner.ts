import { env } from "cloudflare:workers";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { trustedAccess } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function trustedEmail() {
  return (await getDb().select().from(trustedAccess).where(eq(trustedAccess.slot,1)).get())?.email ?? "";
}
export async function ownerRole(){
  const user=await getChatGPTUser();
  const owner=env.ORDERMITRA_OWNER_EMAIL?.trim().toLowerCase();
  if(!user||!owner) return null;
  const email=user.email.trim().toLowerCase();
  if(email===owner) return "owner" as const;
  if(email===await trustedEmail()) return "helper" as const;
  return null;
}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","Vary":"Cookie"}});
export function sameOrigin(req:Request){
  const origin=req.headers.get("origin");
  return !origin||origin===new URL(req.url).origin;
}
