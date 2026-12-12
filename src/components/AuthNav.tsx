"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Avatar from "@/components/Avatar";

interface Me {
  id: string;
  email: string;
  name: string;
}

const userIcon = (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="5.2" r="2.8" />
    <path d="M2.8 13.4c.8-2.8 2.7-4.2 5.2-4.2s4.4 1.4 5.2 4.2" />
  </svg>
);

// Logto mark — rounded square + keyhole, matches the auth pages
const logtoIcon = (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="6" width="12" height="8" rx="2" />
    <path d="M5 6V4.5a3 3 0 0 1 6 0V6" />
  </svg>
);

const signupIcon = (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="5.2" r="2.8" />
    <path d="M2.8 13.4c.8-2.8 2.7-4.2 5.2-4.2s4.4 1.4 5.2 4.2" />
    <path d="M12.5 2.5v3M11 4h3" />
  </svg>
);

export default function AuthNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<Me | null>(null);
  const [loaded, setLoaded] = useState(false);

  const refreshUser = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  // The header persists across client-side navigations, so re-check on
  // every route change — a login on /login must reflect immediately.
  useEffect(() => {
    refreshUser();
  }, [pathname, refreshUser]);

  // AuthForm/PasskeyAuth/Google dispatch this right after a successful
  // sign-in so the nav updates even before the route changes.
  useEffect(() => {
    const onAuth = () => refreshUser();
    window.addEventListener("aml:auth", onAuth);
    return () => window.removeEventListener("aml:auth", onAuth);
  }, [refreshUser]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.refresh();
  };

  if (!loaded) return <div className="h-8 w-10 sm:w-20" />;

  if (user) {
    return (
      <div className="flex items-center gap-2.5">
        <Link href="/profile" className="flex items-center gap-2">
          <Avatar name={user.name} size={30} />
          <span className="hidden text-sm text-muted transition-colors hover:text-ink sm:block">
            {user.name.split(" ")[0]}
          </span>
        </Link>
        <button
          onClick={logout}
          className="hidden rounded-lg border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:text-ink sm:block"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Avatar guest size={30} className="hidden sm:inline-flex" />
      <Link
        href="/login"
        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        {logtoIcon}
        <span className="hidden sm:inline">Sign in</span>
      </Link>
      <Link
        href="/signup"
        className="flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 py-1.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-emerald-300"
      >
        {signupIcon}
        <span className="hidden sm:inline">Sign up</span>
      </Link>
    </div>
  );
}
