import type { Metadata } from "next";
import ExcelLab from "@/components/ExcelLab";
import { EXCEL_EXERCISES } from "@/lib/excel-exercises";
import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";

export const metadata: Metadata = {
  title: "Excel Practice Lab — MIS Reporting | AML/KYC Wiki",
  description:
    "Hands-on Excel lab for operational MIS reporting — SUMIFS, lookups, INDEX-MATCH, dashboards and QA drills on a real in-browser spreadsheet.",
  alternates: { canonical: "/excel-lab" },
};

export const dynamic = "force-dynamic";

export default async function ExcelLabPage({
  searchParams,
}: {
  searchParams: Promise<{ ex?: string }>;
}) {
  const sp = await searchParams;
  const user = await getSessionUser();
  const progress = user ? await getProgress(user.id) : {};
  const doneIds = Object.keys(progress)
    .filter((k) => k.startsWith("excelpass:excel-lab/"))
    .map((k) => k.slice("excelpass:excel-lab/".length));

  return (
    <ExcelLab
      exercises={EXCEL_EXERCISES}
      doneIds={doneIds}
      initialId={typeof sp.ex === "string" ? sp.ex : undefined}
    />
  );
}
