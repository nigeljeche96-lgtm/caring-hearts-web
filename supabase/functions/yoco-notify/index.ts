import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@4";
import { admin, confirmDonation } from "../_shared/donations.ts";
import { verifyYoco } from "../_shared/payment-verification.ts";
const respond = (text: string, status = 200) => new Response(text, { status, headers: corsHeaders });
const schema = z.object({ type: z.string(), payload: z.object({ id: z.string().min(1), amount: z.number().int().positive(), currency: z.string(), status: z.string(), mode: z.string(), metadata: z.object({ checkoutId: z.string().min(1) }) }) });
Deno.serve(async req => {
  if (req.method === "OPTIONS") return respond("ok");
  if (req.method !== "POST") return respond("Method not allowed", 405);
  try {
    const secret = Deno.env.get("YOCO_WEBHOOK_SECRET");
    if (!secret) return respond("Payment confirmation not configured", 503);
    const body = await req.text();
    if (!verifyYoco(body, req.headers, secret)) return respond("Invalid signature", 403);
    const event = JSON.parse(body);
    if (event.type !== "payment.succeeded") return respond("ok");
    const parsed = schema.safeParse(event);
    if (!parsed.success) return respond("Invalid notification", 400);
    const p = parsed.data.payload;
    if (p.mode !== "live" || p.status !== "succeeded" || p.currency !== "ZAR") return respond("ok");
    const { data, error } = await admin().from("donation_checkouts").select("id,amount_cents").eq("provider", "yoco").eq("provider_checkout_id", p.metadata.checkoutId).maybeSingle();
    if (error) return respond("Could not check payment", 500);
    if (!data) return respond("ok");
    if (data.amount_cents !== p.amount) return respond("Amount mismatch", 400);
    await confirmDonation(data.id, "yoco", p.amount, `yoco-${p.id}`);
    return respond("ok");
  } catch { return respond("Could not confirm payment", 500); }
});
