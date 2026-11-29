// Admin access — emails listed in ADMIN_EMAILS (comma-separated) plus the
// site owner's contact address by default.
const DEFAULT_ADMINS = [
  "admin@aml-kyc-wiki",
  "prasanthkannanlive@gmail.com",
];

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const list = (
    process.env.ADMIN_EMAILS ?? DEFAULT_ADMINS.join(",")
  )
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}
