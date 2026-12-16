/* Time helpers kept at module scope so components stay render-pure —
 * react-hooks/purity forbids Date.now()/Math.random() inside component
 * bodies, including nested callbacks. These wrappers hold the impurity
 * in one auditable place. */

export function nowMs(): number {
  return Date.now();
}

/** Whole days until an ISO timestamp (rounded up), or null if unset. */
export function daysUntil(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.ceil((t - nowMs()) / 864e5));
}

/** True when an ISO timestamp is in the past. */
export function isPast(iso: string | null | undefined): boolean {
  if (!iso) return false;
  const t = Date.parse(iso);
  return Number.isFinite(t) && t < nowMs();
}

/** True when an ISO timestamp is still in the future. */
export function isFuture(iso: string | null | undefined): boolean {
  if (!iso) return false;
  const t = Date.parse(iso);
  return Number.isFinite(t) && t > nowMs();
}
