import { NextRequest, NextResponse } from "next/server";
import { addFeedback, hitRateLimit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

// POST { name?, email?, message, page?, category? } — user feedback/suggestions.
export async function POST(req: NextRequest) {
  try {
    const { name, email, message, page, category, screenshot } = await req.json();
    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    // optional compressed screenshot — data URL only, capped size
    let shot: string | undefined;
    if (typeof screenshot === "string" && screenshot) {
      if (
        !/^data:image\/(png|jpe?g|webp);base64,/.test(screenshot) ||
        screenshot.length > 400_000
      ) {
        return NextResponse.json({ ok: false }, { status: 400 });
      }
      shot = screenshot;
    }
    const CATEGORIES = ["bug", "content", "idea", "question", "other"];
    const cat =
      typeof category === "string" && CATEGORIES.includes(category)
        ? category
        : "";
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
    const rl = await hitRateLimit(`feedback:${ip}`, 10, 3600);
    if (!rl.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }
    const user = await getSessionUser();
    await addFeedback({
      name: typeof name === "string" ? name.slice(0, 120) : "",
      email:
        (typeof email === "string" && email.slice(0, 200)) ||
        user?.email ||
        "",
      message: message.trim(),
      category: cat || undefined,
      page: typeof page === "string" ? page.slice(0, 200) : undefined,
      userId: user?.id,
      screenshot: shot,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
