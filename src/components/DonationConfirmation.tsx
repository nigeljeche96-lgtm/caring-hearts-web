import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { donationConsent, initialDonationReceipt, reportDonationReceipt, type DonationReceipt } from "@/lib/donation-tracking";

export default function DonationConfirmation() {
  const [params] = useSearchParams();
  const { t } = useTranslation();
  const status = params.get("status");
  const query = useQuery({
    queryKey: ["donation-receipt", initialDonationReceipt],
    enabled: status === "success" && !!initialDonationReceipt,
    retry: false, staleTime: Infinity, refetchOnWindowFocus: false,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("donation-status", { body: { token: initialDonationReceipt, consent: donationConsent() } });
      if (error) throw new Error("Receipt unavailable");
      const receipt = data as DonationReceipt;
      reportDonationReceipt(receipt);
      return receipt;
    },
  });
  if (!["success", "cancelled", "failed"].includes(status || "")) return null;
  const state = status !== "success" ? status : query.isFetching ? "checking" : query.data?.status === "paid" ? "paid" : "pending";
  return <section className="container mx-auto px-4 mb-8" aria-live="polite">
    <div className="bg-card border border-primary/30 rounded-xl p-6 max-w-4xl mx-auto" role="status">
      <h2 className="font-heading text-2xl font-bold mb-2">{t(`donationReceipt.${state}Title`)}</h2>
      <p className="text-muted-foreground">{t(`donationReceipt.${state}Text`)}</p>
      {state === "paid" && <p className="mt-3 font-semibold">{query.data?.currency} {query.data?.value?.toFixed(2)}</p>}
      {state === "pending" && initialDonationReceipt && <Button className="mt-4" variant="outline" onClick={() => query.refetch()}>{t("donationReceipt.checkAgain")}</Button>}
    </div>
  </section>;
}
