/* Canonical site navigation — single source of truth for the header nav,
 * the admin "navigation visibility" toggles, and any other surface that
 * needs the list of hideable pages. Footer-only links are appended in
 * EXTRA_NAV_PATHS so admins can hide them too. */

export interface NavItemDef {
  href: string;
  /** English label — used by the admin dashboard. */
  label: string;
  /** i18n dictionary key — when set, Header/Footer translate it. */
  i18nKey?: string;
}

export interface NavGroupDef {
  /** i18n key for the group heading. */
  labelKey: string;
  /** English group heading — admin fallback. */
  label: string;
  items: NavItemDef[];
}

export const NAV_GROUPS: NavGroupDef[] = [
  {
    labelKey: "nav.learn",
    label: "Learn",
    items: [
      { href: "/courses", label: "Courses", i18nKey: "nav.courses" },
      { href: "/aml-training", label: "AML Training", i18nKey: "nav.amlTraining" },
      { href: "/transaction-monitoring-training", label: "TM Training", i18nKey: "nav.tmTraining" },
      { href: "/paths", label: "Paths", i18nKey: "nav.paths" },
      { href: "/training", label: "Training", i18nKey: "nav.training" },
      { href: "/disciplines", label: "Disciplines", i18nKey: "nav.disciplines" },
      { href: "/tech", label: "Tech", i18nKey: "tech" },
      { href: "/sql", label: "SQL Track" },
      { href: "/excel-lab", label: "Excel Lab" },
      { href: "/library", label: "Library", i18nKey: "nav.library" },
      { href: "/doc-studio", label: "Doc Studio" },
    ],
  },
  {
    labelKey: "nav.practice",
    label: "Practice",
    items: [
      { href: "/practice", label: "Lifecycle Sessions", i18nKey: "practiceSessions" },
      { href: "/playground", label: "Playground", i18nKey: "nav.playground" },
      { href: "/sandbox", label: "Sandbox", i18nKey: "nav.sandbox" },
      { href: "/exams", label: "Exams", i18nKey: "nav.exams" },
      { href: "/cert-mocks", label: "Cert Mocks" },
      { href: "/review", label: "Review", i18nKey: "nav.review" },
      { href: "/labs", label: "Data Lab" },
      { href: "/tools", label: "Tools", i18nKey: "nav.tools" },
      { href: "/job-simulation", label: "Simulation", i18nKey: "nav.simulation" },
      { href: "/arcade", label: "Arcade", i18nKey: "nav.arcade" },
      { href: "/challenge", label: "Challenge", i18nKey: "challenge" },
      { href: "/sprint", label: "Weekly Sprint" },
    ],
  },
  {
    labelKey: "nav.explore",
    label: "Explore",
    items: [
      { href: "/cases", label: "Cases", i18nKey: "nav.cases" },
      { href: "/regulators", label: "Regulators", i18nKey: "nav.regulators" },
      { href: "/stack", label: "Stack", i18nKey: "nav.stack" },
      { href: "/interview-prep", label: "Interview", i18nKey: "nav.interview" },
      { href: "/careers", label: "Careers", i18nKey: "nav.careers" },
      { href: "/jd-gap", label: "JD Gap Analyzer" },
      { href: "/resume-check", label: "Resume Check" },
      { href: "/portfolio", label: "Portfolio" },
      { href: "/resources", label: "Resources", i18nKey: "nav.resources" },
      { href: "/leaderboard", label: "Leaderboard", i18nKey: "nav.leaderboard" },
      { href: "/teams", label: "Teams" },
      { href: "/news", label: "News", i18nKey: "nav.news" },
      { href: "/research", label: "Research", i18nKey: "nav.research" },
      { href: "/glossary", label: "Glossary", i18nKey: "nav.glossary" },
      { href: "/about", label: "About", i18nKey: "nav.about" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

/* Paths that appear in the footer (or bottom bar) but not the header nav —
 * still hideable via the admin toggles. */
export const EXTRA_NAV_PATHS: NavItemDef[] = [
  { href: "/cheatsheets", label: "Cheatsheets" },
  { href: "/typologies", label: "Typologies" },
  { href: "/crypto-risk", label: "Crypto Risk" },
  { href: "/tm-console", label: "TM Console" },
  { href: "/community", label: "Community" },
  { href: "/forum", label: "Forum" },
  { href: "/drills", label: "Drill Bank" },
  { href: "/quests", label: "Quest Matrix" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

/** Flat {href,label} list for admin toggles — header items first, then
 *  footer-only paths, deduplicated. */
export const SITE_NAV_PATHS: { href: string; label: string }[] = (() => {
  const seen = new Set<string>();
  const out: { href: string; label: string }[] = [];
  for (const item of [...NAV_GROUPS.flatMap((g) => g.items), ...EXTRA_NAV_PATHS]) {
    if (seen.has(item.href)) continue;
    seen.add(item.href);
    out.push({ href: item.href, label: item.label });
  }
  return out;
})();
