import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@4";
import { admin, confirmDonation } from "../_shared/donations.ts";
import { payfastBody, verifyPayfast } from "../_shared/payment-verification.ts";
const respond = (text: string, status = 200) => new Response(text, { status, headers: corsHeaders });
const schema = z.object({ merchant_id: z.string(), m_payment_id: z.uuid(), pf_payment_id: z.string().regex(/^\d+$/), payment_status: z.string(), amount_gross: z.coerce.number().positive() });
Deno.serve(async req => {
  if (req.method === "OPTIONS") return respond("ok");
  if (req.method !== "POST") return respond("Method not allowed", 405);
  try {
    const fields = new URLSearchParams(await req.text());
    const parsed = schema.safeParse(Object.fromEntries(fields));
    if (!parsed.success) return respond("Invalid notification", 400);
    const payment = parsed.data;
    if (payment.merchant_id !== Deno.env.get("PAYFAST_MERCHANT_ID") || !verifyPayfast(fields, Deno.env.get("PAYFAST_PASSPHRASE") || "")) return respond("Invalid signature", 403);
    // Independent provider validation prevents fabricated signed notifications.
    const verification = await fetch("https://www.payfast.co.za/eng/query/validate", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: payfastBody(fields) });
    if (!verification.ok || (await verification.text()).trim() !== "VALID") return respond("Provider validation failed", 403);
    if (payment.payment_status !== "COMPLETE") return respond("ok");
    const { data, error } = await admin().from("donation_checkouts").select("id,amount_cents,status").eq("id", payment.m_payment_id).eq("provider", "payfast").maybeSingle();
    if (error) return respond("Could not check payment", 500);
    if (!data) return respond("ok"); // Unrelated or legacy merchant payments are not site conversions.
    if (data.amount_cents !== Math.round(payment.amount_gross * 100)) return respond("Amount mismatch", 400);
    await confirmDonation(data.id, "payfast", data.amount_cents, `payfast-${payment.pf_payment_id}`);
    return respond("ok");
  } catch { return respond("Could not confirm payment", 500); }
});
