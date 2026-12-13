import { getSiteFlags } from "@/lib/db";
import AuthNudge from "@/components/AuthNudge";

/* Server wrapper — pulls the live referral promo so the signup nudge can
   advertise the current offer without a client fetch. */
export default async function AuthNudgeGate() {
  const flags = await getSiteFlags();
  const pct = flags.referralPromo?.active ? flags.referralPromo.discountPct : null;
  return <AuthNudge referralPct={pct} />;
}
