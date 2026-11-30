import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import { ProWall, StarterWall } from "@/components/ProWall";
import type { ReactNode } from "react";

export function isProPlan(plan?: string): boolean {
  return plan === "pro" || plan === "team";
}

/** True once the user has passed at least one module check — the paywall
 *  only appears after that first earned milestone. */
function hasPassedModuleCheck(progress: Record<string, string>): boolean {
  return Object.keys(progress).some((k) => k.startsWith("mquizpass:"));
}

/**
 * Server-side paywall wrapper. Pro/Team users see `children`; everyone else
 * sees an upgrade wall describing the tool. Signed-in users who have not
 * yet passed a module check see a "start free" prompt instead — the
 * paywall only appears after their first module check. Guests still see
 * the upgrade wall since they cannot accumulate progress anyway.
 */
export default async function ProGate({
  tool,
  blurb,
  children,
}: {
  tool: string;
  blurb: string;
  children: ReactNode;
}) {
  const user = await getSessionUser();
  if (isProPlan(user?.plan)) return <>{children}</>;
  if (user) {
    const progress = await getProgress(user.id);
    if (!hasPassedModuleCheck(progress)) return <StarterWall tool={tool} />;
  }
  return <ProWall tool={tool} blurb={blurb} />;
}
