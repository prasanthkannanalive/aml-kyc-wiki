/*
 * CoursePath — guided module map for a course page. Renders the learner's
 * route through the course as connected nodes: intro → each module (with its
 * chapter count and quiz gate) → completion. States come from real progress:
 * done / in-progress / up-next / locked. Pure server-rendered markup + CSS.
 */

export interface PathModule {
  num: string | number;
  title: string;
  chapters: number;
  read: number;
  /** module check exists */
  hasQuiz: boolean;
  quizPassed: boolean;
  /** chapter-quiz gate currently locks this module */
  locked: boolean;
}

function StateIcon({ state }: { state: string }) {
  if (state === "done")
    return (
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8.5l3.5 3.5L13 5" />
      </svg>
    );
  if (state === "locked")
    return (
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="7" width="10" height="7" rx="1.5" />
        <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
      </svg>
    );
  return null;
}

const STATE_STYLE: Record<string, { ring: string; text: string; bar: string }> = {
  done: { ring: "border-emerald-400/60 bg-emerald-400/10 text-emerald-300", text: "text-emerald-300", bar: "bg-emerald-400" },
  partial: { ring: "border-sky-400/50 bg-sky-400/10 text-sky-300", text: "text-sky-300", bar: "bg-sky-400" },
  next: { ring: "border-amber-300/50 bg-amber-300/10 text-amber-300", text: "text-amber-300", bar: "bg-amber-300/60" },
  locked: { ring: "border-line bg-surface-2/60 text-faint", text: "text-faint", bar: "bg-line" },
  upcoming: { ring: "border-line/70 bg-surface/40 text-faint", text: "text-faint", bar: "bg-line/60" },
};

export default function CoursePath({ modules }: { modules: PathModule[] }) {
  const complete = modules.map(
    (m) => m.chapters > 0 && m.read >= m.chapters && (!m.hasQuiz || m.quizPassed)
  );
  // the learner's position: first module that isn't complete and isn't locked
  const currentIdx = modules.findIndex((m, i) => !complete[i] && !m.locked);

  const states = modules.map((m, i) => {
    const pct = m.chapters ? m.read / m.chapters : 0;
    let state: keyof typeof STATE_STYLE;
    if (complete[i]) state = "done";
    else if (m.locked) state = "locked";
    else if (i === currentIdx) state = m.read > 0 ? "partial" : "next";
    else state = "upcoming";
    return { m, state, pct };
  });

  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex min-w-max items-stretch gap-0">
        {states.map(({ m, state, pct }, i) => {
          const st = STATE_STYLE[state];
          return (
            <div key={m.num} className="flex items-center">
              {i > 0 && (
                <div className="relative mx-1 h-px w-6 shrink-0 bg-line sm:w-8" aria-hidden>
                  <div
                    className={`absolute inset-y-0 left-0 ${st.bar} transition-all`}
                    style={{ width: state === "done" ? "100%" : state === "partial" ? `${Math.round(pct * 100)}%` : "0%" }}
                  />
                </div>
              )}
              <div
                className={`w-36 shrink-0 rounded-xl border p-3 transition-colors sm:w-44 ${st.ring}`}
                title={`${m.title} — ${m.read}/${m.chapters} chapters${m.hasQuiz ? (m.quizPassed ? " · quiz passed" : " · module check") : ""}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-bold">M{m.num}</span>
                  <span className={st.text}>
                    <StateIcon state={state} />
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] font-semibold leading-4 text-ink">
                  {m.title}
                </p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className={`h-full rounded-full ${st.bar} transition-all`}
                    style={{ width: `${Math.round(pct * 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[9.5px] text-faint">
                  {m.read}/{m.chapters} ch
                  {m.hasQuiz && (m.quizPassed ? " · ✓ check" : " · check")}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
