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
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: "top 82%", once: true };

      // XP-bar style progress line — fills continuously as the section scrolls
      gsap.fromTo(
        el.querySelector(".path-fill"),
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          transformOrigin: "left center",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            end: "bottom 60%",
            scrub: 0.6,
          },
        }
      );

      // step cards unlock one by one
      gsap.from(el.querySelectorAll(".path-step"), {
        y: 34,
        opacity: 0,
        scale: 0.94,
        duration: 0.55,
        ease: "back.out(1.7)",
        stagger: 0.24,
        scrollTrigger: st,
      });
      gsap.from(el.querySelectorAll(".path-num"), {
        scale: 0,
        duration: 0.45,
        ease: "back.out(2.8)",
        stagger: 0.24,
        scrollTrigger: st,
      });

      // 3D tilt toward cursor — game-card feel
      cardRefs.current.forEach((card) => {
        if (!card) return;
        const rxTo = gsap.quickTo(card, "rotationX", { duration: 0.4, ease: "power2.out" });
        const ryTo = gsap.quickTo(card, "rotationY", { duration: 0.4, ease: "power2.out" });
        card.addEventListener("mousemove", (e) => {
          const r = card!.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ryTo(px * 10);
          rxTo(-py * 8);
        });
        card.addEventListener("mouseleave", () => {
          gsap.to(card, {
            rotationX: 0,
            rotationY: 0,
            duration: 0.7,
            ease: "elastic.out(1, 0.5)",
          });
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref}>
      {/* XP-bar progress line */}
      <div className="path-line relative mb-7 h-[3px] w-full overflow-hidden rounded-full bg-line/50">
        <div className="path-fill absolute inset-0 origin-left bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-300" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" style={{ perspective: "1200px" }}>
        {STEPS.map((s, i) => (
          <div
            key={s.title}
            ref={(node) => {
              cardRefs.current[i] = node;
            }}
            className="path-step group rounded-2xl border border-line/70 bg-surface/40 p-4 transition-colors duration-300 will-change-transform hover:border-emerald-400/60 hover:bg-emerald-400/[0.06]"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="flex items-center justify-between">
              <span className="path-num inline-flex h-7 w-7 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10 font-mono text-[11px] font-bold text-emerald-300 shadow-[0_0_12px_-2px_rgba(52,211,153,0.5)]">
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
