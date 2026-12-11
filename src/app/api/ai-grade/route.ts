import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { hitRateLimit } from "@/lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * AI grading for TM Console investigation notes and SAR narratives.
 * Uses Netlify AI Gateway injected credentials (ANTHROPIC_API_KEY /
 * ANTHROPIC_BASE_URL) — on hosts without the gateway this returns 501
 * and the client falls back to keyword scoring.
 */

const MODEL = process.env.AI_GRADE_MODEL ?? "claude-haiku-4-5";

interface GradeRequest {
  kind?: string;
  alertTitle?: string;
  scenario?: string;
  text?: string;
  findings?: string[];
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
    const rl = await hitRateLimit(`ai-grade:${ip}`, 20, 300);
    if (!rl.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    if (!process.env.ANTHROPIC_API_KEY || !process.env.ANTHROPIC_BASE_URL) {
      return NextResponse.json(
        { ok: false, reason: "ai_unavailable" },
        { status: 501 }
      );
    }

    const body = (await req.json()) as GradeRequest;
    const kind = body.kind === "sar" ? "SAR narrative" : "investigation notes";
    const text = typeof body.text === "string" ? body.text.slice(0, 4000) : "";
    if (text.trim().length < 20) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const findings = Array.isArray(body.findings)
      ? body.findings.filter((f): f is string => typeof f === "string").slice(0, 12)
      : [];

    const client = new Anthropic();
    const prompt = `You are grading an AML transaction-monitoring analyst's ${kind}.

Alert: ${body.alertTitle ?? "unknown"}
Scenario: ${(body.scenario ?? "").slice(0, 1200)}
Key findings the analyst should have documented: ${findings.join("; ") || "not specified"}

The analyst's text:
"""
${text}
"""

Grade strictly but fairly as a senior BSA officer would:
- score 0-100 for completeness, accuracy, and investigative quality
- Call out what is correct and specific vs vague or wrong
- Name any key findings that were missed
- For a SAR narrative, also judge whether it reads like a filing (who/what/when/where/why/how, typology, amounts, red flags)

Respond with ONLY a JSON object, no markdown:
{"score": <0-100>, "verdict": "<one line>", "strengths": ["..."], "gaps": ["..."], "missedFindings": ["..."]}`;

    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 700,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = msg.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    const jsonStart = raw.indexOf("{");
    const jsonEnd = raw.lastIndexOf("}");
    if (jsonStart === -1 || jsonEnd === -1) {
      return NextResponse.json({ ok: false, reason: "parse" }, { status: 502 });
    }
    const graded = JSON.parse(raw.slice(jsonStart, jsonEnd + 1)) as {
      score?: number;
      verdict?: string;
      strengths?: string[];
      gaps?: string[];
      missedFindings?: string[];
    };

    return NextResponse.json({
      ok: true,
      score: typeof graded.score === "number" ? Math.max(0, Math.min(100, graded.score)) : null,
      verdict: typeof graded.verdict === "string" ? graded.verdict.slice(0, 300) : "",
      strengths: Array.isArray(graded.strengths) ? graded.strengths.slice(0, 6) : [],
      gaps: Array.isArray(graded.gaps) ? graded.gaps.slice(0, 6) : [],
      missedFindings: Array.isArray(graded.missedFindings)
        ? graded.missedFindings.slice(0, 8)
        : [],
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown";
    return NextResponse.json(
      { ok: false, reason: "error", detail: msg.slice(0, 200) },
      { status: 502 }
    );
  }
}
