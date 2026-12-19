import Link from "next/link";
import MobileNav from "@/components/MobileNav";
import ThemeToggle from "@/components/ThemeToggle";
import AuthNav from "@/components/AuthNav";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";
import NavMenu, { type NavGroup } from "@/components/NavMenu";
import HeaderSearch from "@/components/HeaderSearch";
import { cookies, headers } from "next/headers";
import { getLang, t } from "@/lib/i18n";
import { getSiteFlags } from "@/lib/db";
import { NAV_GROUPS } from "@/lib/nav";
import ModeToggle, { type LearnMode } from "@/components/ModeToggle";

export default async function Header() {
  const lang = await getLang();
  const flags = await getSiteFlags();
  const cookieMode = (await cookies()).get("akw-mode")?.value;
  // subdomain default: theory./practice./game.<domain> opens that mode
  // when no explicit mode cookie exists — cookie always wins
  const hostSub = ((await headers()).get("host") ?? "").split(".")[0];
  const hostMode: LearnMode | null =
    hostSub === "theory" || hostSub === "practice" || hostSub === "game"
      ? hostSub
      : hostSub === "practical"
        ? "practice"
        : null;
  const mode: LearnMode =
    cookieMode === "theory" || cookieMode === "read"
      ? "theory"
      : cookieMode === "game"
        ? "game"
        : cookieMode === "practice"
          ? "practice"
          : (hostMode ?? "practice");
  const hidden = new Set(flags.hiddenPaths);
  const L = (k: string) => t(lang, k);

  const groups: NavGroup[] = NAV_GROUPS.map((g) => ({
    label: L(g.labelKey),
    items: g.items.map((i) => ({
      href: i.href,
      label: i.i18nKey ? L(i.i18nKey) : i.label,
    })),
  }))
    .map((g) => ({ ...g, items: g.items.filter((i) => !hidden.has(i.href)) }))
    .filter((g) => g.items.length > 0);

  // strict modes — Practice mode shows only hands-on content;
  // theory (courses, chapters, reference) stays behind the Read toggle
  const PRACTICE_HREFS = new Set([
    "/practice", "/playground", "/sandbox", "/exams", "/cert-mocks", "/review", "/labs",
    "/tools", "/job-simulation", "/arcade", "/challenge", "/sprint",
    "/interview-prep", "/careers", "/jd-gap", "/resume-check",
    "/portfolio", "/leaderboard", "/teams", "/pricing", "/contact",
  ]);
  // game mode — the playful, competitive slice: sims, arcade, challenges,
  // sprints and leaderboards
  const GAME_HREFS = new Set([
    "/practice", "/playground", "/sandbox", "/job-simulation", "/arcade",
    "/challenge", "/sprint", "/labs", "/leaderboard", "/teams",
  ]);
  const allowed =
    mode === "practice" ? PRACTICE_HREFS : mode === "game" ? GAME_HREFS : null;
  const visible = allowed
    ? groups
        .map((g) => ({
          ...g,
          items: g.items.filter((i) => allowed.has(i.href)),
        }))
        .filter((g) => g.items.length > 0)
    : groups;

  // mode-aware nav — the active mode's group floats to the front
  const modeGroup =
    mode === "theory" ? L("nav.learn") : L("nav.practice");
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
          <NavMenu
            groups={navGroups}
            topLinks={hidden.has("/pricing") ? [] : [{ href: "/pricing", label: "Pricing" }]}
          />
          <LanguageSwitcher lang={lang} />
          <ThemeToggle />
          <MobileNav
            groups={navGroups}
            topLinks={hidden.has("/pricing") ? [] : [{ href: "/pricing", label: "Pricing" }]}
            searchLabel={L("nav.search")}
            menuLabel={L("nav.menu")}
          />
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
