import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getTeams, hitRateLimit, saveTeams, genTeamCode, type TeamRecord } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ ok: false, error: "auth" }, { status: 401 });
    // Join-by-code is brute-forceable and create spams the teams doc — cap both.
    const rl = await hitRateLimit(`teams:${user.id}`, 30, 3600);
    if (!rl.allowed) {
      return NextResponse.json({ ok: false, error: "rate-limited" }, { status: 429 });
    }

    const {
      action,
      name,
      code,
      seatLimit,
      teamId,
      assignId,
      aTitle,
      aHref,
      aNote,
      aDue,
    } = await req.json();
    const teams = await getTeams();

    if (action === "create") {
      const teamName = typeof name === "string" && name.trim() ? name.trim().slice(0, 60) : "Study group";
      let c = genTeamCode();
      while (teams.some((t) => t.code === c)) c = genTeamCode();
      const team: TeamRecord = {
        id: crypto.randomUUID(),
        name: teamName,
        code: c,
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        members: [user.id],
        seatLimit:
          Number(seatLimit) >= 1
            ? Math.min(Math.floor(Number(seatLimit)), 500)
            : undefined,
      };
      teams.push(team);
      await saveTeams(teams);
      return NextResponse.json({ ok: true, team });
    }

    if (action === "join") {
      const c = typeof code === "string" ? code.trim().toUpperCase() : "";
      const team = teams.find((t) => t.code === c);
      if (!team) return NextResponse.json({ ok: false, error: "not-found" }, { status: 404 });
      if (team.seatLimit && team.members.length >= team.seatLimit) {
        return NextResponse.json({ ok: false, error: "full" }, { status: 409 });
      }
      if (!team.members.includes(user.id)) {
        team.members.push(user.id);
        await saveTeams(teams);
      }
      return NextResponse.json({ ok: true, team });
    }

    /* ---- assignments ---- */

    const team = teams.find((t) => t.id === teamId);
    if (!team) return NextResponse.json({ ok: false, error: "not-found" }, { status: 404 });
    if (!team.members.includes(user.id)) {
      return NextResponse.json({ ok: false, error: "not-member" }, { status: 403 });
    }
    team.assignments = team.assignments ?? [];
    const isManager = team.createdBy === user.id;

    if (action === "assign") {
      if (!isManager) {
        return NextResponse.json({ ok: false, error: "manager-only" }, { status: 403 });
      }
      const title = typeof aTitle === "string" ? aTitle.trim().slice(0, 120) : "";
      const href = typeof aHref === "string" ? aHref.trim().slice(0, 200) : "";
      if (!title || !href.startsWith("/")) {
        return NextResponse.json({ ok: false }, { status: 400 });
      }
      team.assignments.push({
        id: crypto.randomUUID(),
        title,
        href,
        note: typeof aNote === "string" ? aNote.trim().slice(0, 300) : undefined,
        dueDate: typeof aDue === "string" && aDue ? aDue.slice(0, 10) : undefined,
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        completions: {},
      });
      await saveTeams(teams);
      return NextResponse.json({ ok: true, team });
    }

    if (action === "complete" || action === "uncomplete") {
      const aId = typeof assignId === "string" ? assignId : "";
      const asg = team.assignments.find((a) => a.id === aId);
      if (!asg) return NextResponse.json({ ok: false, error: "not-found" }, { status: 404 });
      if (action === "complete") {
        asg.completions[user.id] = new Date().toISOString();
      } else {
        delete asg.completions[user.id];
      }
      await saveTeams(teams);
      return NextResponse.json({ ok: true, team });
    }

    if (action === "unassign") {
      if (!isManager) {
        return NextResponse.json({ ok: false, error: "manager-only" }, { status: 403 });
      }
      const aId = typeof assignId === "string" ? assignId : "";
      team.assignments = team.assignments.filter((a) => a.id !== aId);
      await saveTeams(teams);
      return NextResponse.json({ ok: true, team });
    }

    return NextResponse.json({ ok: false }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
