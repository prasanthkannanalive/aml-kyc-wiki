import Link from "next/link";

/* Launch banner — renders on the homepage whenever a promo is live
   (referral or founding-member). Driven entirely by site flags, so
   flipping the promo in admin makes it appear/disappear with no deploy. */

export default function LaunchBanner({
  referralPct,
  referralEndsAt,
  foundingPct,
}: {
  referralPct: number | null;
  referralEndsAt?: string;
  foundingPct: number | null;
}) {
  if (!referralPct && !foundingPct) return null;

  const daysLeft = referralEndsAt
    ? Math.max(0, Math.ceil((Date.parse(referralEndsAt) - Date.now()) / 864e5))
    : null;

  const headline = referralPct
    ? `Launch week — invite friends, you both get ${referralPct}% off Pro`
    : `Launch offer — first members get ${foundingPct}% off Pro`;

  return (
    <Link
      href={referralPct ? "/profile" : "/pricing"}
      className="group mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-gradient-to-r from-emerald-400/15 via-emerald-400/5 to-transparent px-5 py-4 transition-colors hover:border-emerald-400/70"
    >
      <div className="flex items-center gap-3">
        <span className="text-xl">🚀</span>
        <div>
          <p className="text-sm font-bold text-ink">{headline}</p>
          <p className="mt-0.5 text-xs text-muted">
            {referralPct
              ? "Share your invite link — every friend who joins pays you both."
              : "Auto-applied at checkout for early members."}
            {daysLeft !== null && daysLeft > 0 && (
              <span className="ml-1 font-semibold text-amber-300">
                · ends in {daysLeft} day{daysLeft === 1 ? "" : "s"}
              </span>
            )}
          </p>
        </div>
      </div>
      <span className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-zinc-950 transition-colors group-hover:bg-emerald-300">
        {referralPct ? "Get your invite link →" : "Claim offer →"}
      </span>
    </Link>
  );
}
