import { NextRequest, NextResponse } from "next/server";
import { getProgress, hitRateLimit, setCert } from "@/lib/db";
import { getCourse } from "@/lib/content";
import { getSessionUser } from "@/lib/auth";

// POST { courseSlug } — issue (or return existing) verifiable certificate id.
// Requires sign-in AND a recorded final-exam pass for that course.
// "sql-track" is a special slug for the SQL for AML/KYC technical track —
// its pass key is sqlpass:sql-track/final (recorded by the capstone quiz).
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Sign in to earn a certificate." },
        { status: 401 }
      );
    }
    const rl = await hitRateLimit(`cert:${user.id}`, 10, 3600);
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests — try again later." },
        { status: 429 }
      );
    }
    const { courseSlug } = await req.json();
    const progress = await getProgress(user.id);

    if (courseSlug === "sql-track") {
      if (!progress["sqlpass:sql-track/final"]) {
        return NextResponse.json(
          { ok: false, error: "Pass the SQL capstone assessment first." },
          { status: 403 }
        );
      }
      const id = `AMLK-SQLA-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const rec = {
        id,
        courseSlug: "sql-track",
        courseTitle: "SQL for AML/KYC — Transaction Monitoring Track",
        code: "SQL-AML",
        userId: user.id,
        email: user.email,
        issuedAt: new Date().toISOString(),
      };
      await setCert(rec);
      return NextResponse.json({ ok: true, id, cert: rec });
    }

    if (courseSlug === "quick-start") {
      if (!progress["passed:quick-start"]) {
        return NextResponse.json(
          { ok: false, error: "Pass the Quick Start assessment first." },
          { status: 403 }
        );
      }
      const id = `AMLK-QCK-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const rec = {
        id,
        courseSlug: "quick-start",
        courseTitle: "AML/KYC Quick Start — Foundations Certificate",
        code: "QCK-AML",
        userId: user.id,
        email: user.email,
        issuedAt: new Date().toISOString(),
      };
      await setCert(rec);
      return NextResponse.json({ ok: true, id, cert: rec });
    }

    const course = typeof courseSlug === "string" ? getCourse(courseSlug) : null;
    if (!course) return NextResponse.json({ ok: false }, { status: 400 });

    // The pass must be on record for THIS user — tracked when the final
    // exam is submitted with a passing score.
    if (!progress[`passed:${course.slug}`]) {
      return NextResponse.json(
        { ok: false, error: "Pass the final assessment first." },
        { status: 403 }
      );
    }

    const id = `AMLK-${course.code.replace(/[^A-Z0-9]/gi, "").slice(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const rec = {
      id,
      courseSlug: course.slug,
      courseTitle: course.title,
      code: course.code,
      userId: user.id,
      email: user.email,
      issuedAt: new Date().toISOString(),
    };
    await setCert(rec);
    return NextResponse.json({ ok: true, id, cert: rec });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
