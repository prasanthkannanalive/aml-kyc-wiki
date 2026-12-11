// Admin access — emails listed in ADMIN_EMAILS (comma-separated env var).
// Fails closed: with no env var configured, nobody is an admin. Do NOT
// hardcode addresses here — signup does not verify email ownership, so a
// baked-in admin email is a takeover waiting to happen.
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}
