import { ImageResponse } from "next/og";

export const alt = "AML/KYC Wiki — Financial Crime Operations Knowledge Base";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0c0c0e 0%, #101418 55%, #0d1f17 100%)",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#34d399",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 800,
              color: "#052e1b",
            }}
          >
            A
          </div>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#fafafa" }}>
            AML<span style={{ color: "#34d399" }}>/</span>KYC Wiki
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: 60,
              fontWeight: 800,
              color: "#fafafa",
              lineHeight: 1.1,
              letterSpacing: -1,
            }}
          >
            Financial Crime Operations
            <br />
            <span style={{ color: "#34d399" }}>Knowledge Base</span>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#a1a1aa", lineHeight: 1.35 }}>
            Courses, cert mocks &amp; hands-on labs for AML/KYC analysts
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["Courses", "Cert Mocks", "TM Labs", "SAR Practice"].map((t) => (
            <div
              key={t}
              style={{
                fontSize: 22,
                color: "#d4d4d8",
                border: "1px solid #3f3f46",
                borderRadius: 999,
                padding: "10px 22px",
                background: "rgba(255,255,255,0.04)",
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
