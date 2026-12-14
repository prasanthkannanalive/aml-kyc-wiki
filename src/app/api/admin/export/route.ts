import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import {
  getAllPaymentRecords,
  getSubscribers,
  getUsers,
  isTestPayment,
} from "@/lib/db";

export const dynamic = "force-dynamic";

function csvCell(v: unknown): string {
  const s = v === undefined || v === null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  return [headers, ...rows]
    .map((r) => r.map(csvCell).join(","))
    .join("\n");
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ error: "Admins only." }, { status: 403 });
  }

  const type = req.nextUrl.searchParams.get("type") ?? "";
  let csv = "";
  let filename = "export.csv";

  if (type === "subscribers") {
    const subs = await getSubscribers();
    csv = toCsv(
      ["email", "source", "subscribed_at"],
      subs.map((s) => [s.email, s.source, s.ts])
    );
    filename = "subscribers.csv";
  } else if (type === "users") {
    const users = await getUsers();
    csv = toCsv(
      [
        "name", "email", "plan", "pro_until", "mock_until", "team_seats",
        "discount_pct", "discount_code", "referred_by", "referral_count",
        "created_at", "last_login_at", "login_count",
      ],
      users.map((u) => [
        u.name, u.email, u.plan ?? "free", u.proUntil ?? "", u.mockUntil ?? "",
        u.teamSeats ?? "", u.discountPct ?? "", u.discountCode ?? "",
        u.referredBy ?? "", u.referralCount ?? 0, u.createdAt,
        u.lastLoginAt ?? "", u.loginCount ?? 0,
      ])
    );
    filename = "users.csv";
  } else if (type === "payments") {
    const payments = (await getAllPaymentRecords()).filter((p) => !isTestPayment(p));
    csv = toCsv(
      [
        "paid_at", "date", "email", "plan", "amount_inr", "kind", "status",
        "source", "discount", "order_id", "payment_id", "subscription_id",
      ],
      payments.map((p) => [
        p.paidAt ?? "", p.ts, p.email, p.plan, p.amountInr, p.kind ?? "",
        p.status, p.source, p.discount ?? "", p.orderId, p.paymentId ?? "",
        p.subscriptionId ?? "",
      ])
    );
    filename = "payments.csv";
  } else if (type === "referrals") {
    const users = await getUsers();
    const byId = new Map(users.map((u) => [u.id, u]));
    csv = toCsv(
      ["referrer_email", "referee_email", "referee_joined", "referrer_total_referrals"],
      users
        .filter((u) => u.referredBy)
        .map((u) => [
          byId.get(u.referredBy!)?.email ?? u.referredBy,
          u.email,
          u.createdAt,
          byId.get(u.referredBy!)?.referralCount ?? "",
        ])
    );
    filename = "referrals.csv";
  } else {
    return NextResponse.json(
      { error: "type must be subscribers|users|payments|referrals" },
      { status: 400 }
    );
  }

  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
