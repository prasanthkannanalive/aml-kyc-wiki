import type { MetadataRoute } from "next";
import { courses } from "@/lib/content";
import { enforcementCases } from "@/lib/cases";
import { listChapters } from "@/lib/chapters";
import { disciplines } from "@/lib/disciplines";
import { news, research } from "@/lib/editorial";
import { TERM_PAGES } from "@/lib/glossary-terms";

export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
  // No lastModified on static routes — stamping "now" on every request
  // makes lastmod meaningless and Google learns to ignore it. Real dates
  // are emitted only for dated editorial content below.
  const routes: MetadataRoute.Sitemap = [
    "",
    "/courses",
    "/aml-training",
    "/kyc-training",
    "/transaction-monitoring-training",
    "/aml-interview-questions",
    "/sar-writing",
    "/pep-screening",
    "/edd-guide",
    "/aml-jobs",
    "/aml-certification-mock-tests",
    "/cams-training",
    "/iibf-training",
    "/nism-training",
    "/cgss-training",
    "/tm-scenarios",
    "/compare",
    "/audit",
    "/passport",
    "/quick-start",
    "/paths",
    "/training",
    "/cases",
    "/regulators",
    "/stack",
    "/interview-prep",
    "/leaderboard",
    "/analytics",
    "/glossary",
    "/disciplines",
    "/practice",
    "/playground",
    "/goaml-lab",
    "/case-files",
    "/screening-lab",
    "/cheatsheets",
    "/typologies",
    "/crypto-risk",
    "/banking",
    "/walkthrough",
    "/sandbox",
    "/exams",
    "/cert-mocks",
    "/cert-mocks/compare",
    "/cert-mocks/iibf-aml-kyc",
    "/cert-mocks/nism-xxiv",
    "/cert-mocks/cams",
    "/cert-mocks/cgss",
    "/cert-mocks/ops-tooling",
    "/review",
    "/labs",
    "/teams",
    "/sar-writer",
    "/sar-writing-practice",
    "/alert-investigation",
    "/doc-spotter",
    "/filing",
    "/tools",
    "/job-simulation",
    "/tm-console",
    "/tm-console/cases",
    "/lookback",
    "/examiner",
    "/structure-lab",
    "/risk-lab",
    "/pipeline-lab",
    "/rail-lab",
    "/community",
    "/osint-lab",
    "/crypto-trace",
    "/sanctions-lab",
    "/fraud-lab",
    "/chargeback-lab",
    "/rfi-lab",
    "/capstone",
    "/careers",
    "/resources",
    "/library",
    "/doc-studio",
    "/arcade",
    "/challenge",
    "/sprint",
    "/jd-gap",
    "/resume-check",
    "/portfolio",
    "/tech",
    "/sql",
    "/sql/ide",
    "/excel-lab",
    "/about",
    "/privacy",
    "/terms",
    "/pricing",
    "/contact",
    "/news",
    "/research",
    "/drills",
    "/forum",
    "/quests",
  ].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.8,
  }));

  for (const d of disciplines) {
    routes.push({
      url: `${base}/disciplines/${d.slug}`,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const c of courses) {
    routes.push({
      url: `${base}/courses/${c.slug}`,
      changeFrequency: "monthly",
      priority: 0.9,
    });
    // /training/[slug] is deliberately noindexed (player duplicate of the
    // chapter pages) — keep it out of the sitemap so GSC stops flagging it.
    for (const ch of listChapters(c.slug)) {
      routes.push({
        url: `${base}/courses/${c.slug}/chapters/${ch.num}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  for (const t of TERM_PAGES) {
    routes.push({
      url: `${base}/glossary/${t.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const c of enforcementCases) {
    routes.push({
      url: `${base}/cases/${c.slug}`,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const a of news) {
    routes.push({
      url: `${base}/news/${a.slug}`,
      lastModified: new Date(a.date),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  for (const a of research) {
    routes.push({
      url: `${base}/research/${a.slug}`,
      lastModified: new Date(a.date),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  return routes;
}
