import { readConsent, type ConsentChoice } from "./consent";
export const DONATION_SEND_TO = "AW-16757792492/HrLQCKWkxcwdEOy93rY-";
export type DonationReceipt = { status: "paid" | "pending" | "unverified"; value?: number; currency?: string; transactionId?: string; reportAds?: boolean; reportAnalytics?: boolean };
const optedOut = () => !!(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
export function donationConsent(): ConsentChoice | null {
  const choice = readConsent();
  return optedOut() ? null : choice;
}
/** Strip the guest receipt capability before Google tags or page-view effects can read the URL. */
export function takeDonationReceipt(): string | null {
  if (!["/donation", "/campaigns"].includes(window.location.pathname)) return null;
  const token = new URLSearchParams(window.location.hash.slice(1)).get("receipt");
  if (token) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  return token && /^[a-f0-9-]{72}$/.test(token) ? token : null;
}
export const initialDonationReceipt = typeof window === "undefined" ? null : takeDonationReceipt();
export function reportDonationReceipt(receipt: DonationReceipt) {
  if (receipt.status !== "paid" || !receipt.transactionId || receipt.currency !== "ZAR" || !Number.isFinite(receipt.value) || receipt.value! < 5 || optedOut()) return;
  const choice = donationConsent();
  const event = { value: receipt.value, currency: receipt.currency, transaction_id: receipt.transactionId };
  if (receipt.reportAds && choice?.advertising) window.gtag?.("event", "conversion", { ...event, send_to: DONATION_SEND_TO });
  if (receipt.reportAnalytics && choice?.analytics) window.gtag?.("event", "donation_completed", event);
}
/** A checkout start is only a funnel indicator, never a donation conversion. */
export function reportDonationCheckout(provider: "payfast" | "yoco" | "donorbox", value: number, currency: string) {
  if (donationConsent()?.analytics) window.gtag?.("event", "begin_checkout", { payment_provider: provider, value, currency });
}
