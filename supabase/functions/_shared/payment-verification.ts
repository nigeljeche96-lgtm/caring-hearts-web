import { createHash, createHmac, timingSafeEqual } from "node:crypto";
export const pfEncode = (value: string) => encodeURIComponent(value.trim()).replace(/%20/g, "+").replace(/%[0-9a-f]{2}/g, m => m.toUpperCase());
export function payfastBody(fields: URLSearchParams) {
  return Array.from(fields).filter(([key]) => key !== "signature").map(([k,v]) => `${k}=${pfEncode(v)}`).join("&");
}
function same(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  return x.length === y.length && timingSafeEqual(x,y);
}
export function verifyPayfast(fields: URLSearchParams, passphrase: string) {
  let body = payfastBody(fields);
  if (passphrase) body += `&passphrase=${pfEncode(passphrase)}`;
  return same(createHash("md5").update(body).digest("hex"), fields.get("signature") || "");
}
export function verifyYoco(body: string, headers: Headers, secret: string, now = Date.now()) {
  const id = headers.get("webhook-id"), ts = headers.get("webhook-timestamp");
  if (!id || !ts || !/^\d+$/.test(ts) || Math.abs(now / 1000 - Number(ts)) > 180 || !secret.startsWith("whsec_")) return false;
  const key = Uint8Array.from(atob(secret.slice(6)), c => c.charCodeAt(0));
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest("base64");
  return (headers.get("webhook-signature") || "").split(" ").some(s => s.startsWith("v1,") && same(expected, s.slice(3)));
}
