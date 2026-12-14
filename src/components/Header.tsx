import Link from "next/link";
import MobileNav from "@/components/MobileNav";
import ThemeToggle from "@/components/ThemeToggle";
import AuthNav from "@/components/AuthNav";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";
import NavMenu, { type NavGroup } from "@/components/NavMenu";
import HeaderSearch from "@/components/HeaderSearch";
import { cookies } from "next/headers";
import { getLang, t } from "@/lib/i18n";
import { getSiteFlags } from "@/lib/db";
import ModeToggle, { type LearnMode } from "@/components/ModeToggle";

export default async function Header() {
  const lang = await getLang();
  const flags = await getSiteFlags();
  const cookieMode = (await cookies()).get("akw-mode")?.value;
  // practice is the default — only an explicit theory/read choice opts out
  const mode: LearnMode =
    cookieMode === "theory" || cookieMode === "read" ? "theory" : "practice";
  const hidden = new Set(flags.hiddenPaths);
  const L = (k: string) => t(lang, k);

  const groups: NavGroup[] = [
    {
      label: L("nav.learn"),
      items: [
        { href: "/courses", label: L("nav.courses") },
        { href: "/paths", label: L("nav.paths") },
        { href: "/training", label: L("nav.training") },
        { href: "/disciplines", label: L("nav.disciplines") },
        { href: "/tech", label: L("tech") },
        { href: "/sql", label: "SQL Track" },
        { href: "/library", label: L("nav.library") },
        { href: "/doc-studio", label: "Doc Studio" },
      ],
    },
    {
      label: L("nav.practice"),
      items: [
        { href: "/practice", label: L("practiceSessions") },
        { href: "/playground", label: L("nav.playground") },
        { href: "/sandbox", label: L("nav.sandbox") },
        { href: "/exams", label: L("nav.exams") },
        { href: "/cert-mocks", label: "Cert Mocks" },
        { href: "/review", label: L("nav.review") },
        { href: "/labs", label: "Data Lab" },
        { href: "/tools", label: L("nav.tools") },
        { href: "/job-simulation", label: L("nav.simulation") },
        { href: "/arcade", label: L("nav.arcade") },
        { href: "/challenge", label: L("challenge") },
        { href: "/sprint", label: "Weekly Sprint" },
      ],
    },
    {
      label: L("nav.explore"),
      items: [
        { href: "/cases", label: L("nav.cases") },
        { href: "/regulators", label: L("nav.regulators") },
        { href: "/stack", label: L("nav.stack") },
        { href: "/interview-prep", label: L("nav.interview") },
        { href: "/careers", label: L("nav.careers") },
        { href: "/jd-gap", label: "JD Gap Analyzer" },
        { href: "/resume-check", label: "Resume Check" },
        { href: "/portfolio", label: "Portfolio" },
        { href: "/resources", label: L("nav.resources") },
        { href: "/leaderboard", label: L("nav.leaderboard") },
        { href: "/teams", label: "Teams" },
        { href: "/news", label: L("nav.news") },
        { href: "/research", label: L("nav.research") },
        { href: "/glossary", label: L("nav.glossary") },
        { href: "/about", label: L("nav.about") },
        { href: "/pricing", label: "Pricing" },
        { href: "/contact", label: "Contact" },
      ],
    },
  ].map((g) => ({ ...g, items: g.items.filter((i) => !hidden.has(i.href)) }))
    .filter((g) => g.items.length > 0);

  // strict modes — Practice mode shows only hands-on content;
  // theory (courses, chapters, reference) stays behind the Read toggle
  const PRACTICE_HREFS = new Set([
    "/practice", "/playground", "/sandbox", "/exams", "/cert-mocks", "/review", "/labs",
    "/tools", "/job-simulation", "/arcade", "/challenge", "/sprint",
    "/interview-prep", "/careers", "/jd-gap", "/resume-check",
    "/portfolio", "/leaderboard", "/teams", "/pricing", "/contact",
  ]);
  const visible =
    mode === "practice"
      ? groups
          .map((g) => ({
            ...g,
            items: g.items.filter((i) => PRACTICE_HREFS.has(i.href)),
          }))
          .filter((g) => g.items.length > 0)
      : groups;

  // mode-aware nav — the active mode's group floats to the front
  const modeGroup = mode === "practice" ? L("nav.practice") : L("nav.learn");
  const mi = visible.findIndex((g) => g.label === modeGroup);
  if (mi > 0) visible.unshift(visible.splice(mi, 1)[0]);
  const navGroups = visible;

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo size={32} />
          <span className="hidden text-lg font-semibold tracking-tight sm:inline">
            AML<span className="text-emerald-400">/</span>KYC Wiki
          </span>
        </Link>

        <div className="flex flex-1 justify-center">
          <HeaderSearch placeholder={`${L("nav.search")}…`} />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <ModeToggle initial={mode} />
          <NavMenu groups={navGroups} />
          <LanguageSwitcher lang={lang} />
          <ThemeToggle />
          <MobileNav groups={navGroups} searchLabel={L("nav.search")} menuLabel={L("nav.menu")} />
          <AuthNav />
          <Link
            href="/courses"
            className="hidden rounded-lg bg-emerald-400 px-3.5 py-1.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-emerald-300 lg:block"
          >
            {L("nav.browse")}
          </Link>
        </div>
      </div>
    </header>
  );
}
