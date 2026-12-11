import { NextRequest, NextResponse } from "next/server";
import { getChallengeBoard, hitRateLimit, submitChallenge } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { challengeDay } from "@/lib/challenge";
import { sprintQuestions } from "@/lib/sprint";

const DAY_RE = /^(\d{4}-\d{2}-\d{2}|sprint-\d{4}-W\d{2})$/;
const ANON_KEY_RE = /^a:[a-zA-Z0-9-]{8,64}$/;

function questionsFor(day: string) {
  if (day.startsWith("sprint-")) return sprintQuestions(day);
  // challengeDay is deterministic per UTC date — regenerate the same set.
  return challengeDay(new Date(`${day}T00:00:00Z`)).questions;
}

function bad() {
  return NextResponse.json({ ok: false }, { status: 400 });
}

export async function GET(req: NextRequest) {
  const day =
    req.nextUrl.searchParams.get("day") ??
    new Date().toISOString().slice(0, 10);
  if (!DAY_RE.test(day)) return bad();
  const board = await getChallengeBoard(day);
  return NextResponse.json({ ok: true, day, board: board.slice(0, 50) });
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
    const rl = await hitRateLimit(`challenge:${ip}`, 30, 60);
    if (!rl.allowed) return bad();

    const body = await req.json();
    const { day, name, answers, key } = body ?? {};
    if (typeof day !== "string" || !DAY_RE.test(day)) return bad();

    // Scores are computed server-side from the submitted answers — the
    // client-supplied `score` field is ignored so the board can't be
    // topped by a hand-crafted POST.
    const questions = questionsFor(day);
    if (!Array.isArray(answers) || answers.length !== questions.length) {
      return bad();
    }
    const score = answers.reduce(
      (n, a, i) =>
        n + (typeof a === "string" && a === questions[i]?.answer ? 1 : 0),
      0
    );

    // Signed-in users are identified by session — client-supplied keys ignored.
    const user = await getSessionUser();
    const playerKey = user
      ? `u:${user.id}`
      : typeof key === "string" && ANON_KEY_RE.test(key)
        ? key
        : null;
    if (!playerKey) return bad();

    const display = (
      user?.name ??
      (typeof name === "string" ? name : "")
    )
      .trim()
      .slice(0, 24);

    const { board, rank } = await submitChallenge(day, {
      key: playerKey,
      name: display || "Player",
      score,
      ts: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, board: board.slice(0, 50), rank });
  } catch {
    return bad();
  }
}
