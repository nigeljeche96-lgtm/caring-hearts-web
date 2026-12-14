import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@4";
export const consentSchema = z.object({ analytics: z.boolean(), advertising: z.boolean(), decidedAt: z.string().datetime(), version: z.literal(1) }).nullable().optional();
export const checkoutSchema = z.object({ amount: z.coerce.number().min(5).max(1_000_000), frequency: z.enum(["once", "monthly"]).default("once"), name: z.string().max(120).default(""), email: z.union([z.email(), z.literal("")]).default(""), origin: z.string().url(), consent: consentSchema });
export const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
export async function hashToken(token: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
}
export async function createDonation(provider: "payfast" | "yoco", amount: number, consent: unknown) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const { data, error } = await admin().from("donation_checkouts").insert({ provider, token_hash: await hashToken(token), amount_cents: Math.round(amount * 100), consent }).select("id").single();
  if (error) throw new Error("Could not record donation checkout");
  return { id: data.id as string, token };
}
export async function confirmDonation(id: string, provider: string, amountCents: number, transactionId: string) {
  const { error } = await admin().from("donation_checkouts").update({ status: "paid", transaction_id: transactionId, paid_at: new Date().toISOString() }).eq("id", id).eq("provider", provider).eq("amount_cents", amountCents).eq("status", "pending");
  if (error) throw new Error("Could not record payment confirmation");
}
