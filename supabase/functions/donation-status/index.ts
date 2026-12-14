import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@4";
import { admin, hashToken, consentSchema } from "../_shared/donations.ts";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });
Deno.serve(async req => {
  if (req.method === "OPTIONS") return json({});
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const parsed = z.object({ token: z.string().regex(/^[a-f0-9-]{72}$/), consent: consentSchema }).safeParse(await req.json());
    if (!parsed.success) return json({ error: "Invalid receipt" }, 400);
    const db = admin();
    const { data, error } = await db.from("donation_checkouts").select("id,status,amount_cents,currency,transaction_id,consent,created_at,measurement_claimed_at").eq("token_hash", await hashToken(parsed.data.token)).maybeSingle();
    if (error) return json({ error: "Could not check payment" }, 500);
    // A random, high-entropy receipt capability authenticates this guest; no personal details are returned.
    if (!data || Date.now() - Date.parse(data.created_at) > 7 * 86400000) return json({ status: "unverified" });
    if (data.status !== "paid") return json({ status: "pending" });
    const { data: claim, error: claimError } = await db.from("donation_checkouts").update({ measurement_claimed_at: new Date().toISOString() }).eq("id", data.id).is("measurement_claimed_at", null).select("id");
    if (claimError) return json({ error: "Could not check receipt" }, 500);
    const first = !!claim?.length;
    const before = data.consent, now = parsed.data.consent;
    return json({ status: "paid", value: data.amount_cents / 100, currency: data.currency, transactionId: data.transaction_id, reportAds: first && before?.advertising === true && now?.advertising === true, reportAnalytics: first && before?.analytics === true && now?.analytics === true });
  } catch { return json({ error: "Could not check payment" }, 500); }
});
