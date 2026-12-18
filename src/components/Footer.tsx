import Link from "next/link";
import { getLang, t } from "@/lib/i18n";
import { getSiteFlags } from "@/lib/db";
import Logo from "@/components/Logo";
import { categories } from "@/lib/content";

const CAT_HREF: Record<string, string> = {
  "fraud-prevention": "/courses/fraud-prevention",
  "sanctions-screening": "/courses/sanctions-screening",
  "counter-terrorist-financing": "/courses/counter-terrorist-financing",
  "financial-intelligence": "/courses/financial-intelligence-trafficking",
  "regulatory-frameworks": "/courses",
  "virtual-asset-compliance": "/courses/virtual-asset-compliance",
  "trade-based-laundering": "/courses/trade-based-laundering",
  "financial-crime-technology": "/courses/financial-crime-technology",
  glossary: "/glossary",
};

const GROUPS: { key: string; links: [string, string][] }[] = [
  {
    key: "footer.learn",
    links: [
      ["nav.courses", "/courses"],
      ["nav.amlTraining", "/aml-training"],
      ["nav.tmTraining", "/transaction-monitoring-training"],
      ["nav.training", "/training"],
      ["nav.disciplines", "/disciplines"],
      ["cheatsheets", "/cheatsheets"],
      ["typologies", "/typologies"],
      ["cryptoRisk", "/crypto-risk"],
      ["tech", "/tech"],
      ["sqlTrack", "/sql"],
    ],
  },
  {
    key: "footer.practice",
    links: [
      ["practiceSessions", "/practice"],
      ["nav.playground", "/playground"],
      ["nav.sandbox", "/sandbox"],
      ["certMocks", "/cert-mocks"],
      ["nav.review", "/review"],
      ["nav.simulation", "/job-simulation"],
      ["tmConsole", "/tm-console"],
      ["nav.arcade", "/arcade"],
      ["challenge", "/challenge"],
      ["weeklySprint", "/sprint"],
    ],
  },
  {
    key: "footer.community",
    links: [
      ["nav.careers", "/careers"],
      ["jdGap", "/jd-gap"],
      ["resumeCheck", "/resume-check"],
      ["portfolio", "/portfolio"],
      ["nav.interview", "/interview-prep"],
      ["nav.cases", "/cases"],
      ["nav.regulators", "/regulators"],
      ["nav.leaderboard", "/leaderboard"],
      ["teams", "/teams"],
      ["nav.news", "/news"],
      ["nav.research", "/research"],
    ],
  },
];

const DISCIPLINES_GROUP = "footer.disciplines";

export default async function Footer() {
  const lang = await getLang();
  const flags = await getSiteFlags();
  const hidden = new Set(flags.hiddenPaths);
  return (
    <footer className="border-t border-line/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-6">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <Logo size={32} />
            <span className="text-lg font-semibold">
              AML<span className="text-emerald-400">/</span>KYC Wiki
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted">
            {t(lang, "footer.tagline")}
          </p>
        </div>
        {GROUPS.map((g) => {
          const links = g.links.filter(([, href]) => !hidden.has(href));
          if (!links.length) return null;
          return (
          <div key={g.key}>
            <h3 className="text-sm font-semibold text-ink">{t(lang, g.key)}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {links.map(([lk, href]) => (
                <li key={href}>
                  <Link className="hover:text-ink" href={href}>
                    {t(lang, lk)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          );
        })}
        <div>
          <h3 className="text-sm font-semibold text-ink">{t(lang, DISCIPLINES_GROUP)}</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link className="hover:text-ink" href={CAT_HREF[c.slug] ?? "/courses"}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line/80 py-6 text-center text-xs text-faint">
        <a
          href="https://www.producthunt.com/products/aml-kyc-wiki?utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-aml-kyc-wiki"
          target="_blank"
          rel="noopener noreferrer"
          className="mb-3 inline-block"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="AML/KYC Wiki - AML KYC Training, Cert Mocks & Compliance Labs | Product Hunt"
            width="250"
            height="54"
            src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1356972&theme=dark&t=1797225315603"
          />
        </a>
        <div className="mb-2 flex justify-center gap-4">
          <Link href="/community" className="hover:text-muted">Community</Link>
          <Link href="/forum" className="hover:text-muted">Forum</Link>
          <Link href="/drills" className="hover:text-muted">Drills</Link>
          <Link href="/quests" className="hover:text-muted">Quests</Link>
          <Link href="/pricing" className="hover:text-muted">Pricing</Link>
          <Link href="/contact" className="hover:text-muted">Contact</Link>
          <Link href="/privacy" className="hover:text-muted">Privacy</Link>
          <Link href="/terms" className="hover:text-muted">Terms</Link>
        </div>
        {t(lang, "footer.note")}
        {lang !== "en" && (
          <span className="mt-1 block">{t(lang, "footer.langnote")}</span>
        )}
      </div>
    </footer>
  );
}
