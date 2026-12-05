import { ImageResponse } from "next/og";
import { getUserById } from "@/lib/db";
import { buildPortfolio } from "@/lib/portfolio";

export const dynamic = "force-dynamic";
export const size = { width: 1200, height: 630 };

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getUserById(id).catch(() => null);
  const stats = user ? await buildPortfolio(user.id).catch(() => null) : null;

  const name = user?.name ?? "AML/KYC Analyst";
  const rank = stats?.sqlRankLabel ?? "Getting started";
  const xp = stats?.sqlXp ?? 0;
  const xpMax = stats?.sqlXpMax ?? 1;
  const quests = stats?.sqlQuests ?? 0;
  const chapters = stats?.chaptersRead ?? 0;
  const pct = Math.round((xp / Math.max(xpMax, 1)) * 100);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #0c0c0e 0%, #101418 55%, #0e1a14 100%)",
          color: "#f4f4f5",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: "#34d399",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 900,
              color: "#052e1b",
            }}
          >
            A
          </div>
          <div style={{ fontSize: "24px", fontWeight: 700, letterSpacing: "0.1em" }}>
            AML/KYC WIKI
          </div>
          <div
            style={{
              marginLeft: "auto",
              fontSize: "18px",
              fontWeight: 700,
              color: "#6ee7b7",
              border: "1px solid #34d39955",
              borderRadius: "999px",
              padding: "8px 20px",
            }}
          >
            Verified portfolio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: "26px", color: "#a1a1aa", marginBottom: "10px" }}>
            {name} — proof of work
          </div>
          <div style={{ fontSize: "58px", fontWeight: 800, lineHeight: 1.1, maxWidth: "1000px" }}>
            {rank}
          </div>
          <div
            style={{
              marginTop: "20px",
              height: "14px",
              borderRadius: "999px",
              background: "#1c1c22",
              display: "flex",
              overflow: "hidden",
              maxWidth: "900px",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                background: "linear-gradient(90deg, #10b981, #6ee7b7)",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: "36px", marginTop: "22px" }}>
            {[
              [`${xp}`, "SQL XP"],
              [`${quests}`, "Quests"],
              [`${chapters}`, "Chapters"],
            ].map(([v, l]) => (
              <div key={l} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: "34px", fontWeight: 800, color: "#6ee7b7" }}>{v}</div>
                <div style={{ fontSize: "18px", color: "#a1a1aa" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: "22px", color: "#a1a1aa" }}>
            aml-kyc-wiki.vercel.app/portfolio
          </div>
          <div style={{ fontSize: "18px", color: "#71717a" }}>
            Server-verified · not self-reported
          </div>
        </div>
      </div>
    ),
    size
  );
}
