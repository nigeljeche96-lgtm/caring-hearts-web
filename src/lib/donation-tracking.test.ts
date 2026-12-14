import { beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_KEY } from "./consent";
import { reportDonationReceipt, reportDonationCheckout, DONATION_SEND_TO, takeDonationReceipt, type DonationReceipt } from "./donation-tracking";
const paid: DonationReceipt = { status: "paid", value: 500, currency: "ZAR", transactionId: "payfast-test", reportAds: true, reportAnalytics: true };
const consent = (analytics: boolean, advertising: boolean) => localStorage.setItem(CONSENT_KEY, JSON.stringify({ version: 1, analytics, advertising, decidedAt: new Date().toISOString() }));
beforeEach(() => { localStorage.clear(); window.gtag = vi.fn(); Object.defineProperty(navigator, "globalPrivacyControl", { configurable: true, value: false }); });
describe("confirmed donation tracking", () => {
  it("reports actual confirmed value, currency and transaction reference", () => { consent(true,true); reportDonationReceipt(paid); expect(window.gtag).toHaveBeenCalledWith("event", "conversion", { value: 500, currency: "ZAR", transaction_id: "payfast-test", send_to: DONATION_SEND_TO }); });
  it("never counts pending or unverified payments", () => { consent(true,true); reportDonationReceipt({ ...paid, status: "pending" }); reportDonationReceipt({ ...paid, status: "unverified" }); expect(window.gtag).not.toHaveBeenCalled(); });
  it("requires current advertising consent, not analytics acceptance", () => { consent(true,false); reportDonationReceipt(paid); expect(window.gtag).not.toHaveBeenCalledWith("event", "conversion", expect.anything()); });
  it("does not replay denied or already-claimed receipts", () => { consent(true,true); reportDonationReceipt({ ...paid, reportAds: false, reportAnalytics: false }); expect(window.gtag).not.toHaveBeenCalled(); });
  it("respects GPC for both receipt and checkout tracking", () => { consent(true,true); Object.defineProperty(navigator,"globalPrivacyControl", {value:true}); reportDonationReceipt(paid); reportDonationCheckout("payfast",500,"ZAR"); expect(window.gtag).not.toHaveBeenCalled(); });
  it("sends nothing before a consent choice", () => { reportDonationReceipt(paid); reportDonationCheckout("yoco",500,"ZAR"); expect(window.gtag).not.toHaveBeenCalled(); });
  it("rejects missing transaction IDs and invalid payment values", () => { consent(true,true); reportDonationReceipt({ ...paid, transactionId: "" }); reportDonationReceipt({ ...paid, value: NaN }); expect(window.gtag).not.toHaveBeenCalled(); });
  it("treats checkout starts as analytics only, not a successful gift", () => { consent(true,true); reportDonationCheckout("payfast",500,"ZAR"); expect(window.gtag).toHaveBeenCalledTimes(1); expect(window.gtag).toHaveBeenCalledWith("event","begin_checkout", { payment_provider: "payfast",value:500,currency:"ZAR" }); });
  it("removes guest receipt capabilities before tracking", () => { const token = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa".repeat(2); window.history.replaceState({},"",`/donation?status=success#receipt=${token}`); expect(takeDonationReceipt()).toBe(token); expect(window.location.hash).toBe(""); });
});
