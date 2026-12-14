import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import {
  addDiscountCodes,
  addProCodes,
  addSiteMessage,
  clearUserPlan,
  deleteDiscountCode,
  deleteUser,
  getFeedback,
  getShareSubmissions,
  getSiteFlags,
  getUserById,
  getUsers,
  grantProDays,
  setFeedbackStatus,
  setShareSubmissionStatus,
  setSiteFlags,
  getTeams,
  saveTeams,
  setUserPlan,
} from "@/lib/db";
import { pushEnabled, sendPush } from "@/lib/push";
import { sendEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

function genCode(): string {
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const seg = () =>
    Array.from(
      { length: 4 },
      () => abc[crypto.randomInt(abc.length)]
    ).join("");
  return `PRO-${seg()}-${seg()}`;
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ error: "Admins only." }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    userId?: string;
    plan?: string;
    count?: number;
    feedbackId?: string;
    status?: string;
    path?: string;
    course?: string;
    courseSlug?: string;
    text?: string;
    href?: string;
    active?: boolean;
    pct?: number;
    prefix?: string;
    maxUses?: number;
    perUserMax?: number;
    firstCycleOnly?: boolean;
    expiresAt?: string;
    note?: string;
    code?: string;
    teamId?: string;
    seatLimit?: number;
    limit?: number;
    discountPct?: number;
    audience?: string;
    discountPrefix?: string;
    discountMaxUses?: number;
    pushTitle?: string;
    pushBody?: string;
    pushUrl?: string;
    subject?: string;
    messageBody?: string;
    link?: string;
    endsAt?: string;
    shareId?: string;
    decision?: string;
  };

  switch (body.action) {
    case "setPlan": {
      if (!body.userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
      if (body.plan === "pro" || body.plan === "team") {
        await setUserPlan(body.userId, body.plan);
      } else {
        await clearUserPlan(body.userId);
      }
      return NextResponse.json({ ok: true });
    }

    case "deleteUser": {
      if (!body.userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
      if (body.userId === user.id) {
        return NextResponse.json({ error: "You can't delete your own account." }, { status: 400 });
      }
      const ok = await deleteUser(body.userId);
      return NextResponse.json({ ok });
    }

    case "genCodes": {
      const n = Math.min(Math.max(body.count ?? 5, 1), 50);
      const codes = Array.from({ length: n }, genCode);
      await addProCodes(codes);
      return NextResponse.json({ ok: true, codes });
    }

    case "feedbackStatus": {
      if (!body.feedbackId || !["new", "read", "resolved"].includes(body.status ?? "")) {
        return NextResponse.json({ error: "feedbackId + status required" }, { status: 400 });
      }
      const ok = await setFeedbackStatus(body.feedbackId, body.status as "new" | "read" | "resolved");
      return NextResponse.json({ ok });
    }

    case "togglePath": {
      if (!body.path || !body.path.startsWith("/")) {
        return NextResponse.json({ error: "path required" }, { status: 400 });
      }
      const flags = await getSiteFlags();
      const hidden = flags.hiddenPaths.includes(body.path)
        ? flags.hiddenPaths.filter((p) => p !== body.path)
        : [...flags.hiddenPaths, body.path];
      await setSiteFlags({ ...flags, hiddenPaths: hidden });
      return NextResponse.json({ ok: true, hiddenPaths: hidden });
    }

    case "toggleFeatured": {
      if (!body.course) {
        return NextResponse.json({ error: "course required" }, { status: 400 });
      }
      const flags = await getSiteFlags();
      const featured = flags.featuredCourses.includes(body.course)
        ? flags.featuredCourses.filter((c) => c !== body.course)
        : [...flags.featuredCourses, body.course];
      await setSiteFlags({ ...flags, featuredCourses: featured });
      return NextResponse.json({ ok: true, featuredCourses: featured });
    }

    case "toggleCourseHidden": {
      if (!body.course) {
        return NextResponse.json({ error: "course required" }, { status: 400 });
      }
      const flags = await getSiteFlags();
      const hiddenCourses = flags.hiddenCourses.includes(body.course)
        ? flags.hiddenCourses.filter((c) => c !== body.course)
        : [...flags.hiddenCourses, body.course];
      await setSiteFlags({ ...flags, hiddenCourses });
      return NextResponse.json({ ok: true, hiddenCourses });
    }

    case "togglePinnedRead": {
      if (!body.courseSlug) {
        return NextResponse.json({ error: "courseSlug required" }, { status: 400 });
      }
      const flags = await getSiteFlags();
      const pinnedReads = flags.pinnedReads.includes(body.courseSlug)
        ? flags.pinnedReads.filter((c) => c !== body.courseSlug)
        : [...flags.pinnedReads, body.courseSlug];
      await setSiteFlags({ ...flags, pinnedReads });
      return NextResponse.json({ ok: true, pinnedReads });
    }

    case "setAnnouncement": {
      const text = (body.text ?? "").trim().slice(0, 200);
      if (!text) {
        return NextResponse.json({ error: "text required" }, { status: 400 });
      }
      const flags = await getSiteFlags();
      await setSiteFlags({
        ...flags,
        announcement: {
          text,
          href: body.href?.trim().slice(0, 200) || undefined,
          active: body.active !== false,
        },
      });
      return NextResponse.json({ ok: true });
    }

    case "clearAnnouncement": {
      const flags = await getSiteFlags();
      await setSiteFlags({ ...flags, announcement: null });
      return NextResponse.json({ ok: true });
    }

    case "setFoundingPromo": {
      const flags = await getSiteFlags();
      await setSiteFlags({
        ...flags,
        foundingPromo: body.active
          ? {
              active: true,
              limit: Math.min(Math.max(body.limit ?? 100, 1), 10000),
              discountPct: Math.min(Math.max(body.discountPct ?? 50, 1), 90),
            }
          : null,
      });
      return NextResponse.json({ ok: true });
    }

    case "setReferralPromo": {
      const flags = await getSiteFlags();
      const endsAt =
        typeof body.endsAt === "string" && body.endsAt.trim()
          ? new Date(body.endsAt).toISOString()
          : undefined;
      await setSiteFlags({
        ...flags,
        referralPromo: body.active
          ? {
              active: true,
              discountPct: Math.min(Math.max(body.discountPct ?? 50, 1), 90),
              endsAt,
            }
          : null,
      });
      return NextResponse.json({ ok: true });
    }

    case "addDiscountCodes": {
      const count = Math.min(Math.max(body.count ?? 5, 1), 100);
      const codes = await addDiscountCodes({
        count,
        pct: body.pct ?? 50,
        prefix: body.prefix,
        maxUses: body.maxUses,
        perUserMax: body.perUserMax,
        firstCycleOnly: body.firstCycleOnly,
        expiresAt: body.expiresAt,
        note: body.note,
      });
      return NextResponse.json({ ok: true, codes: codes.map((c) => c.code) });
    }

    case "deleteDiscountCode": {
      if (!body.code) {
        return NextResponse.json({ error: "code required" }, { status: 400 });
      }
      const ok = await deleteDiscountCode(body.code);
      return NextResponse.json({ ok });
    }

    case "sendPush": {
      if (!pushEnabled()) {
        return NextResponse.json(
          { error: "Push is not configured (VAPID keys missing)." },
          { status: 400 }
        );
      }
      const t = (body.pushTitle ?? "").trim().slice(0, 80);
      const b = (body.pushBody ?? "").trim().slice(0, 300);
      const url = (body.pushUrl ?? "/").trim().slice(0, 200) || "/";
      if (!t || !b) {
        return NextResponse.json({ error: "pushTitle + pushBody required" }, { status: 400 });
      }

      // Resolve audience → set of userIds (undefined = everyone)
      const audience = body.audience ?? "all";
      let userIds: Set<string> | undefined;
      if (audience === "feedback" || audience === "pro" || audience === "free") {
        const [users, feedback] = await Promise.all([getUsers(), getFeedback()]);
        if (audience === "feedback") {
          const emails = new Set(
            feedback.map((f) => f.email.trim().toLowerCase()).filter(Boolean)
          );
          userIds = new Set(
            users
              .filter((u) => emails.has(u.email.trim().toLowerCase()))
              .map((u) => u.id)
          );
          for (const f of feedback) if (f.userId) userIds.add(f.userId);
        } else {
          userIds = new Set(
            users.filter((u) => (audience === "pro") === Boolean(u.plan)).map((u) => u.id)
          );
        }
      }

      // Optional launch discount — mint a single code and append it to the body
      let bodyText = b;
      let code: string | undefined;
      if (body.discountPct && body.discountPct > 0) {
        const created = await addDiscountCodes({
          count: 1,
          pct: body.discountPct,
          prefix: body.discountPrefix || "LAUNCH",
          maxUses: body.discountMaxUses,
          perUserMax: 1,
          firstCycleOnly: true,
          note: "Admin push broadcast",
        });
        code = created[0]?.code;
        if (code) bodyText = `${b} — code ${code} for ${body.discountPct}% off`;
      }

      const r = await sendPush(
        { title: t, body: bodyText.slice(0, 300), url, tag: `admin-${Date.now()}` },
        { userIds }
      );
      return NextResponse.json({ ok: true, ...r, code });
    }

    case "sendMessage": {
      const subject = (body.subject ?? "").trim().slice(0, 140);
      const text = (body.messageBody ?? "").trim().slice(0, 4000);
      if (!subject || !text) {
        return NextResponse.json({ error: "subject + messageBody required" }, { status: 400 });
      }
      const audience =
        body.audience === "pro" || body.audience === "free" ? body.audience : "all";
      const link = typeof body.link === "string" ? body.link.trim().slice(0, 200) : "";
      await addSiteMessage({
        audience,
        subject,
        body: text,
        link: link || undefined,
      });
      const users = await getUsers();
      const recipients = users.filter(
        (u) =>
          audience === "all" ||
          (audience === "pro") === (u.plan === "pro" || u.plan === "team")
      ).length;
      return NextResponse.json({ ok: true, recipients });
    }

    case "reviewShare": {
      const id = body.shareId;
      const decision = body.decision;
      if (!id || (decision !== "approved" && decision !== "rejected")) {
        return NextResponse.json({ error: "shareId + decision required" }, { status: 400 });
      }
      const subs = await getShareSubmissions();
      const sub = subs.find((s) => s.id === id);
      if (!sub) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
      if (sub.status !== "pending") {
        return NextResponse.json({ error: "Already reviewed." }, { status: 400 });
      }
      if (decision === "rejected") {
        await setShareSubmissionStatus(id, "rejected");
        return NextResponse.json({ ok: true });
      }

      // approve → mint a unique one-time code, deliver by email + push
      const flags = await getSiteFlags();
      const pct = flags.referralPromo?.active
        ? flags.referralPromo.discountPct
        : 20;
      const created = await addDiscountCodes({
        count: 1,
        pct,
        prefix: "SHARE",
        maxUses: 1,
        perUserMax: 1,
        firstCycleOnly: true,
        note: `Social share reward — ${sub.platform}`,
      });
      const code = created[0]?.code ?? "";
      await setShareSubmissionStatus(id, "approved", code);

      // verified share → instant reward: +1 day of Pro (stacks on any
      // existing proUntil so paid subscribers just gain a day)
      const proGranted = await grantProDays(sub.userId, 1);

      const target = await getUserById(sub.userId);
      const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";
      if (target) {
        sendEmail({
          to: target.email,
          subject: `Your share reward — 1 day of Pro unlocked`,
          html: `<div style="font-family:system-ui,sans-serif;max-width:520px">
            <h2 style="margin:0 0 12px">🎉 Share approved!</h2>
            <p>Your ${sub.platform} post about AML/KYC Wiki was verified.${proGranted ? " <strong>1 day of Pro is now active on your account</strong> — labs, mocks and tools unlocked." : ""}</p>
            <p style="margin:20px 0;font-size:26px;font-weight:700;letter-spacing:2px;color:#059669">${code}</p>
            <p><strong>${pct}% off your first Pro cycle</strong> as a bonus — redeem it on the pricing page:</p>
            <p style="margin:20px 0"><a href="${SITE}/pricing" style="background:#10b981;color:#052e1b;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:700">Redeem at /pricing →</a></p>
            <p style="font-size:12px;color:#888">The discount is one-time, first billing cycle only.</p>
          </div>`,
        }).catch(() => {});
      }
      if (pushEnabled()) {
        sendPush(
          {
            title: "Share reward approved 🎉",
            body: proGranted
              ? "1 day of Pro unlocked + a discount code in your email."
              : `${pct}% off Pro — your code is in your email.`,
            url: proGranted ? "/playground" : "/pricing",
            tag: `share-${sub.id.slice(0, 8)}`,
          },
          { userIds: new Set([sub.userId]) }
        ).catch(() => {});
      }
      return NextResponse.json({ ok: true, code });
    }

    case "setTeamSeats": {
      if (!body.teamId) {
        return NextResponse.json({ error: "teamId required" }, { status: 400 });
      }
      const teams = await getTeams();
      const t = teams.find((x) => x.id === body.teamId);
      if (!t) return NextResponse.json({ error: "Team not found." }, { status: 404 });
      t.seatLimit =
        typeof body.seatLimit === "number" && body.seatLimit >= 1
          ? Math.min(Math.floor(body.seatLimit), 500)
          : undefined;
      await saveTeams(teams);
      return NextResponse.json({ ok: true, seatLimit: t.seatLimit ?? null });
    }

    default:
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }
}
