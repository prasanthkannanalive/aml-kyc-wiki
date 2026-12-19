"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    title: "Learn the fundamentals",
    body: "Structured courses from AML basics to SAR writing — first module of every course is free.",
    tag: "Free",
    links: [
      ["Courses", "/courses"],
      ["AML training guide", "/aml-training"],
    ],
  },
  {
    title: "Practice the desk",
    body: "Work real alert queues, file SARs and tune TM rules — the daily job, simulated.",
    tag: "Pro",
    links: [
      ["Alert sandbox", "/sandbox"],
      ["TM console", "/tm-console"],
      ["SAR writer", "/sar-writer"],
    ],
  },
  {
    title: "Prove the skill",
    body: "Sit exam-format mocks for IIBF, NISM XXIV, CAMS and CGSS — the credentials employers filter on.",
    tag: "Pro",
    links: [
      ["Cert mocks", "/cert-mocks"],
      ["Exam prep guides", "/aml-certification-mock-tests"],
    ],
  },
  {
    title: "Build proof",
    body: "A public portfolio and skills passport — verifiable evidence of what you can actually do.",
    tag: "Pro",
    links: [
      ["Portfolio", "/portfolio"],
      ["Skills passport", "/passport"],
    ],
  },
  {
    title: "Land the job",
    body: "Live AML/KYC openings matched to your progress, plus resume checks and interview prep.",
    tag: "Free",
    links: [
      ["Open roles", "/careers"],
      ["Interview prep", "/interview-prep"],
      ["Resume check", "/resume-check"],
    ],
  },
] as const;

export default function PathSteps() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: "top 82%", once: true };
      // connector line draws left → right as steps light up
      gsap.from(el.querySelector(".path-line"), {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.4,
        ease: "power2.inOut",
        scrollTrigger: st,
      });
      // each step pops in sequence — the path "builds" in real time
      gsap.from(el.querySelectorAll(".path-step"), {
        y: 34,
        opacity: 0,
        scale: 0.96,
        duration: 0.55,
        ease: "back.out(1.6)",
        stagger: 0.22,
        scrollTrigger: st,
      });
      gsap.from(el.querySelectorAll(".path-num"), {
        scale: 0,
        duration: 0.4,
        ease: "back.out(2.5)",
        stagger: 0.22,
        scrollTrigger: st,
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref}>
      {/* connector line */}
      <div className="path-line mb-6 h-px w-full bg-gradient-to-r from-emerald-400/70 via-emerald-400/25 to-transparent" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((s, i) => (
          <div
            key={s.title}
            className="path-step group rounded-2xl border border-line/70 bg-surface/40 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/50 hover:shadow-[0_8px_30px_-12px_rgba(52,211,153,0.25)]"
          >
            <div className="flex items-center justify-between">
              <span className="path-num inline-flex h-7 w-7 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10 font-mono text-[11px] font-bold text-emerald-300">
                {i + 1}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  s.tag === "Pro"
                    ? "bg-emerald-400 text-zinc-950"
                    : "bg-line/60 text-muted"
                }`}
              >
                {s.tag}
              </span>
            </div>
            <h3 className="mt-3 text-sm font-bold text-ink transition-colors group-hover:text-emerald-300">
              {s.title}
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted">{s.body}</p>
            <div className="mt-3 flex flex-col gap-1">
              {s.links.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                >
                  {label} →
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
