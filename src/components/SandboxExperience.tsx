"use client";

import AlertSandbox, { type SandboxScenario } from "@/components/AlertSandbox";
import { ProWall } from "@/components/ProWall";

/**
 * Sandbox player + paywall. Free users get the first scenario as a taste;
 * the upgrade wall only appears once they have passed a module check
 * (same trigger as every other Pro tool). Pro users get every scenario.
 */
export default function SandboxExperience({
  scenarios,
  pro,
  showWall,
  wallTool,
  wallBlurb,
}: {
  scenarios: SandboxScenario[];
  pro: boolean;
  showWall: boolean;
  wallTool: string;
  wallBlurb: string;
}) {
  return (
    <>
      <AlertSandbox scenarios={scenarios} />
      {!pro && showWall && (
        <div className="mt-8">
          <ProWall tool={wallTool} blurb={wallBlurb} />
        </div>
      )}
    </>
  );
}
