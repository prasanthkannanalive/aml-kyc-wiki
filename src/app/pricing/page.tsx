import type { Metadata } from "next";
import Link from "next/link";
import ViewTracker from "@/components/ViewTracker";
import ProCheckout from "@/components/ProCheckout";
import TeamQuote from "@/components/TeamQuote";
import LaunchBanner from "@/components/LaunchBanner";
import { getSessionUser } from "@/lib/auth";
import { getCoveragePct } from "@/lib/coverage";
import { getSiteFlags, getUserOrdinal, getUsers } from "@/lib/db";
import { courses, totalChapters } from "@/lib/content";

export const metadata: Metadata = {
  title: "Pricing — AML/KYC Wiki",
  description:
    "Free tier plus Pro and Team plans for AML/KYC courses, simulations, tools and the compliance stack landscape.",
};
export const dynamic = "force-dynamic";

const TIERS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    tagline: "Everything you need to explore the knowledge base",
    cta: { label: "Start free", href: "/signup" },
    features: [
      `All ${courses.length} certification courses & ${courses.reduce((s, c) => s + totalChapters(c), 0)} chapters`,
      "Animated scenario cards on every chapter",
      "Module quizzes & knowledge checks",
      "Leaderboard, glossary, news & research",
      "Compliance stack landscape & regulators directory",
      "Community support via contact page",
    ],
    missing: ["Job simulation scored shifts", "Alert sandbox scenarios", "Final exams & course badges", "Priority support"],
    highlight: false,
  },
  {
    name: "Pro",
    price: "₹999",
    period: "/month · ₹7,999/year (save 33%)",
    tagline: "For analysts preparing for roles & certifications",
    cta: { label: "Get Pro — ₹999/mo", href: "#get-pro" },
    features: [
      "Everything in Free",
      "Job simulation — scored analyst shifts",
      "Alert sandbox with disposition feedback",
      "Final exams & verifiable course badges",
      "SAR/STR deadline timer & all interactive tools",
      "Priority email support",
    ],
    missing: [],
    highlight: true,
  },
  {
    name: "Mock Pass",
    price: "₹299",
    period: "one-time · 30 days",
    tagline: "For certification exam windows",
    cta: { label: "Unlock mocks", href: "/cert-mocks" },
    features: [
      "All certification mocks unlocked",
      "IIBF, NISM, CAMS & CGSS formats",
      "Timed conditions & per-option explanations",
      "Section-wise scoring on review",
      "No auto-renewal — access simply ends",
    ],
    missing: [],
    highlight: false,
  },
  {
    name: "Sprint Pass",
    price: "₹599",
    period: "one-time · 30 days",
    tagline: "For an active application or exam window",
    cta: { label: "Start 30-day sprint", href: "#get-pro" },
    features: [
      "Everything in Pro for 30 days",
      "Job simulation, sandbox & SAR writer",
      "SQL IDE + cert mocks unlocked",
      "No auto-renewal — access simply ends",
      "Ideal before walk-ins & interviews",
    ],
    missing: [],
    highlight: false,
  },
  {
    name: "Team",
    price: "₹4,999",
    period: "per seat / year",
    tagline: "For compliance teams & training departments",
    cta: { label: "Get team pricing", href: "#team-pricing" },
    features: [
      "Everything in Pro",
      "Team workspace with seat management",
      "Member progress visibility for managers",
      "Cohort onboarding & priority support",
      "Annual billing via Razorpay, GST invoice",
      "Custom SOP scenarios & SSO on request",
    ],
    missing: [],
    highlight: false,
  },
];

const FAQ = [
  {
    q: "Is there a free trial?",
    a: "Yes — every new account automatically starts with 7 days of full Pro access, no card required. You get the SAR writer, job simulation, SQL IDE and cert mocks immediately; after day 7 it drops to the free tier unless you subscribe. You can also grab the ₹599 Sprint Pass for a fixed 30-day window instead.",
  },
  {
    q: "Do you provide GST invoices?",
    a: "Yes — all plans are billed through Razorpay with GST-compliant invoicing. Pro and Sprint Pass get an instant invoice at checkout; Team plans get consolidated annual invoices with seat management, ideal for budget approval.",
  },
  {
    q: "How do I pay for Pro?",
    a: "Pay securely via Razorpay — ₹999/month or ₹7,999/year. UPI, credit/debit cards, netbanking and wallets are all accepted, and Pro activates instantly when the payment succeeds. You can also redeem a one-time code if you have one.",
  },
  {
    q: "What's the Sprint Pass?",
    a: "A one-time ₹599 payment for 30 days of full Pro access — built for an active application window, upcoming interview or exam date. No subscription and no auto-renewal; access simply ends after 30 days.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes — subscriptions auto-renew monthly or annually and can be cancelled from your account page at any time. Access continues until the end of the paid period.",
  },
  {
    q: "Is there a refund policy?",
    a: "We offer a 7-day money-back guarantee on first-time Pro subscriptions. Team plans are invoiced and refundable pro-rata within 14 days of purchase.",
  },
  {
    q: "Do course badges count as certifications?",
    a: "No — badges are knowledge-base credentials showing you completed the material. They are not accredited qualifications. See our Terms.",
  },
];

export default async function PricingPage() {
  const user = await getSessionUser();
  const coveragePct = user ? await getCoveragePct(user.id) : 0;
  const discountEligible = coveragePct >= 10;

  // founding-member promo banner
  const flags = await getSiteFlags();
  const fp = flags.foundingPromo;
  let founding: { pct: number; spotsLeft: number; isMember: boolean } | null = null;
  if (fp?.active) {
    const totalUsers = (await getUsers()).length;
    const spotsLeft = Math.max(0, fp.limit - totalUsers);
    const ord = user ? await getUserOrdinal(user.id) : 0;
    founding = {
      pct: fp.discountPct,
      spotsLeft,
      isMember: ord > 0 && ord <= fp.limit,
    };
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Pricing</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted">
          Learn free, practice paid. Every course chapter, quiz and the full
          compliance stack landscape stay free — Pro unlocks the simulations,
          exams and tools that mirror real analyst work.
        </p>
      </div>
      <ViewTracker type="search" id="pricing" />

      {founding && (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-amber-300/40 bg-gradient-to-r from-amber-300/10 via-transparent to-transparent p-5 text-center">
          <p className="text-sm font-bold text-ink">
            🏅 Founding Member offer{founding.isMember ? " — unlocked on your account" : ""}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            {founding.pct}% off Pro — auto-applied at checkout, no code needed.
            {founding.spotsLeft > 0
              ? ` Only ${founding.spotsLeft} of the first ${fp?.limit} spots remain.`
              : " All founding spots are claimed."}
          </p>
        </div>
      )}

      {/* referral launch offer — founding has its own banner above */}
      <div className="mx-auto mt-6 max-w-2xl">
        <LaunchBanner
          referralPct={flags.referralPromo?.active ? flags.referralPromo.discountPct : null}
          referralEndsAt={flags.referralPromo?.endsAt}
          foundingPct={null}
        />
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {TIERS.map((t) => (
          <div
            key={t.name}
            className={`relative flex flex-col rounded-2xl border p-6 ${
              t.highlight
                ? "border-emerald-400/50 bg-emerald-400/5 shadow-[0_0_40px_-12px_rgba(52,211,153,0.35)]"
                : "border-line bg-surface/60"
            }`}
          >
            {t.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-400 px-3 py-0.5 text-[11px] font-bold text-zinc-950">
                MOST POPULAR
              </span>
            )}
            <h2 className="text-lg font-bold text-ink">{t.name}</h2>
            <p className="mt-0.5 text-xs text-muted">{t.tagline}</p>
            <div className="mt-4">
              <span className="text-3xl font-bold text-ink">{t.price}</span>
              <span className="ml-1 text-sm text-muted">{t.period}</span>
            </div>
            <ul className="mt-5 flex-1 space-y-2">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-body">
                  <span className="mt-0.5 text-emerald-400">✓</span> {f}
                </li>
              ))}
              {t.missing.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-faint">
                  <span className="mt-0.5 text-zinc-600">—</span> {f}
                </li>
              ))}
            </ul>
            <Link
              href={t.cta.href}
              className={`mt-6 block rounded-xl py-2.5 text-center text-sm font-semibold transition-colors ${
                t.highlight
                  ? "bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
                  : "border border-line text-ink hover:border-emerald-400/40"
              }`}
            >
              {t.cta.label}
            </Link>
          </div>
        ))}
      </div>

      <TeamQuote />

      <p className="mt-4 text-center text-xs text-faint">
        Prices in INR via Razorpay. International cards are accepted — your
        bank converts to INR at its own rate (₹999/mo ≈ $12, ₹7,999/yr ≈ $96).
      </p>

      <ProCheckout
        discountEligible={discountEligible}
        coveragePct={coveragePct}
        accountDiscountPct={user?.discountPct ?? 0}
      />

      <p className="mt-6 text-center text-xs text-faint">
        Payments via Razorpay (UPI, cards, netbanking, wallets) · cancel anytime · prices in INR · see{" "}
        <Link href="/terms" className="text-emerald-400 hover:underline">Terms</Link> &{" "}
        <Link href="/privacy" className="text-emerald-400 hover:underline">Privacy</Link>
      </p>

      <section className="mx-auto mt-14 max-w-2xl">
        <h2 className="text-lg font-semibold text-ink">Frequently asked questions</h2>
        <div className="mt-4 space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-xl border border-line bg-surface/50 p-4">
              <summary className="cursor-pointer text-sm font-medium text-ink marker:text-emerald-400">
                {f.q}
              </summary>
              <p className="mt-2 text-sm leading-6 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
