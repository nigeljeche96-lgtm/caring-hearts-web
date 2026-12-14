import { describe, expect, it } from "vitest";
import { createHash, createHmac } from "node:crypto";
import { payfastBody, verifyPayfast, verifyYoco } from "../../supabase/functions/_shared/payment-verification";
describe("payment notification authenticity", () => {
  it("accepts a signed Payfast body and rejects amount tampering", () => {
    const fields = new URLSearchParams({ merchant_id:"test", amount_gross:"500.00", payment_status:"COMPLETE" });
    fields.set("signature",createHash("md5").update(payfastBody(fields)+"&passphrase=test").digest("hex"));
    expect(verifyPayfast(fields,"test")).toBe(true); fields.set("amount_gross","1000.00"); expect(verifyPayfast(fields,"test")).toBe(false);
  });
  it("accepts Yoco signatures but rejects altered or stale events", () => {
    const now = Date.now(), ts = String(Math.floor(now/1000)), body = '{"type":"payment.succeeded"}', key = "test-only-not-a-provider-credential";
    const secret = "whsec_"+btoa(key), headers = new Headers({ "webhook-id":"test", "webhook-timestamp": ts, "webhook-signature":"v1,"+createHmac("sha256",key).update(`test.${ts}.${body}`).digest("base64") });
    expect(verifyYoco(body,headers,secret,now)).toBe(true); expect(verifyYoco(body+" ",headers,secret,now)).toBe(false); expect(verifyYoco(body,headers,secret,now+181000)).toBe(false);
  });
});
