// Per-device progress for practice sessions — localStorage only, same
// pattern as the rest of the site's guest tracking.

export interface SessionProgress {
  watched?: boolean;
  best?: number | null; // best MCQ exam score
  orderBest?: number | null; // best sequence-order score
}

const KEY = "pe-progress-v1";

export function loadProgress(): Record<string, SessionProgress> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, SessionProgress>;
  } catch {
    return {};
  }
}

export function saveProgress(slug: string, patch: SessionProgress) {
  try {
    const all = loadProgress();
    all[slug] = { ...all[slug], ...patch };
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}
