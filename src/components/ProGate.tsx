import { getSessionUser } from "@/lib/auth";
import { getProgress } from "@/lib/db";
import { ProWall, StarterWall } from "@/components/ProWall";
import ProToolMenu, {
  type ToolMenuConfig,
} from "@/components/ProToolMenu";
import type { ReactNode } from "react";

/** Paywall is live — Pro tools and paid course modules are gated. */
export const AUDIT_OPEN_ACCESS = false;

/** Modules up to this number stay free for everyone (guests included);
 *  chapters in later modules require Pro. Module 0 is front matter. */
export const FREE_MODULE_MAX = 1;

export function chapterNeedsPro(moduleNum: number | undefined): boolean {
  return (moduleNum ?? 0) > FREE_MODULE_MAX;
}

export function isProPlan(plan?: string): boolean {
  if (AUDIT_OPEN_ACCESS) return true;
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
 *
 * Pass `menu` to render the richer preview-menu card (what's inside +
 * prerequisites + free entry point) instead of the plain wall.
 */
export default async function ProGate({
  tool,
  blurb,
  menu,
  children,
}: {
  tool: string;
  blurb: string;
  menu?: Omit<ToolMenuConfig, "stage">;
  children: ReactNode;
}) {
  const user = await getSessionUser();
  if (isProPlan(user?.plan)) return <>{children}</>;
  if (user) {
    const progress = await getProgress(user.id);
    if (!hasPassedModuleCheck(progress)) {
      if (menu)
        return <ProToolMenu config={{ ...menu, stage: "starter" }} />;
      return <StarterWall tool={tool} />;
    }
  }
  if (menu) return <ProToolMenu config={{ ...menu, stage: "pro" }} />;
  return <ProWall tool={tool} blurb={blurb} />;
}
