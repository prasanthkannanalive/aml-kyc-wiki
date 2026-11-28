// Deterministic avatar — initials + hash-derived gradient, stable per name.
// No external service needed; guests get a neutral glyph via `guest` prop.

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function avatarInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function avatarColors(seed: string): { from: string; to: string } {
  const h = hash(seed || "guest");
  const hue1 = h % 360;
  const hue2 = (hue1 + 40 + (h % 80)) % 360;
  return {
    from: `hsl(${hue1} 70% 45%)`,
    to: `hsl(${hue2} 75% 38%)`,
  };
}

export default function Avatar({
  name,
  size = 32,
  guest = false,
  className = "",
}: {
  name?: string;
  size?: number;
  guest?: boolean;
  className?: string;
}) {
  const seed = name?.trim() || "guest";
  const { from, to } = avatarColors(seed);
  const fontSize = Math.max(10, Math.round(size * 0.4));
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${className}`}
      style={{
        width: size,
        height: size,
        fontSize,
        background: `linear-gradient(135deg, ${from}, ${to})`,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.15)",
      }}
      aria-hidden
    >
      {guest ? (
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="5.2" r="2.8" />
          <path d="M2.8 13.4c.8-2.8 2.7-4.2 5.2-4.2s4.4 1.4 5.2 4.2" />
        </svg>
      ) : (
        avatarInitials(seed)
      )}
    </span>
  );
}
