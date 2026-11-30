"use client";

import { useState } from "react";
import AlertSandbox, { type SandboxScenario } from "@/components/AlertSandbox";
import { ProWall } from "@/components/ProWall";

/**
 * Sandbox player + paywall. Free users get the first scenario as a taste;
 * the upgrade wall only appears once they have finished it (or already have
 * free progress elsewhere). Pro users get every scenario and no wall.
 */
export default function SandboxExperience({
  scenarios,
  pro,
  hasProgress,
  wallTool,
  wallBlurb,
}: {
  scenarios: SandboxScenario[];
  pro: boolean;
  hasProgress: boolean;
  wallTool: string;
  wallBlurb: string;
}) {
  const [finished, setFinished] = useState(false);
  return (
    <>
      <AlertSandbox
        scenarios={scenarios}
        onDone={pro ? undefined : () => setFinished(true)}
      />
      {!pro && (finished || hasProgress) && (
        <div className="mt-8">
          <ProWall tool={wallTool} blurb={wallBlurb} />
        </div>
      )}
    </>
  );
}
