import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createDonation, checkoutSchema, admin } from "../_shared/donations.ts";
import { safeOrigin } from "../_shared/allowedOrigin.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const secret = Deno.env.get("YOCO_SECRET_KEY");
    if (!secret) return json({ error: "Card payments are not configured yet." }, 500);

    const parsed = checkoutSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { amount, frequency, name, email, consent } = parsed.data;
    const origin = safeOrigin(parsed.data.origin);
    const donation = await createDonation("yoco", amount, consent);

    const res = await fetch("https://payments.yoco.com/api/checkouts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
        "Idempotency-Key": crypto.randomUUID(),
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100),
        currency: "ZAR",
        successUrl: `${origin}/donation?status=success#receipt=${donation.token}`,
        cancelUrl: `${origin}/donation?status=cancelled`,
        failureUrl: `${origin}/donation?status=failed`,
        metadata: {
          donor_name: name || "Anonymous",
          donor_email: email || "not provided",
          frequency,
          source: "website-donation-widget",
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.redirectUrl) {
      console.error("Yoco checkout error", res.status);
      return json({ error: data?.message || "Could not start the checkout." }, 502);
    }

    const { error: saveError } = await admin().from("donation_checkouts").update({ provider_checkout_id: data.id }).eq("id", donation.id);
    if (saveError) return json({ error: "Could not record checkout" }, 500);
    return json({ redirectUrl: data.redirectUrl, id: data.id });
  } catch (err) {
    console.error("yoco-checkout failed");
    return json({ error: "Unexpected error starting the checkout." }, 500);
  }
});
