import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";

const WARN_DAYS = 7;

/**
 * In-app lifecycle notice: warns Pro/Team subscribers a few days before
 * access ends (cancelled or lapsed subscription). No email infra on the
 * platform, so this is the expiry touchpoint — Razorpay still sends its own
 * payment receipts and renewal notices.
 */
export default async function ProExpiryBanner() {
  const user = await getSessionUser();
  if (!user?.plan || !user.proUntil) return null;
  if (isAdminEmail(user.email)) return null;
  const until = Date.parse(user.proUntil);
  // eslint-disable-next-line react-hooks/purity -- server component: evaluated once per request
  const msLeft = until - Date.now();
  if (msLeft <= 0 || msLeft > WARN_DAYS * 864e5) return null;
  const days = Math.max(1, Math.ceil(msLeft / 864e5));
  const date = new Date(until).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="border-b border-amber-400/30 bg-amber-400/10 px-4 py-2 text-center text-xs text-amber-200">
      Your {user.plan === "team" ? "Team" : "Pro"} access ends on {date} —{" "}
      <Link href="/pricing" className="font-semibold underline underline-offset-2">
        {user.plan === "pro" ? "subscribe to keep Pro tools" : "renew to keep Team tools"}
      </Link>
      {days <= 3 && <span className="ml-2 font-semibold">({days} day{days > 1 ? "s" : ""} left)</span>}
    </div>
  );
}
