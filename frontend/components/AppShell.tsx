"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationBell } from "@/components/notifications/NotificationBell";

type NavItem = { href: string; label: string; icon: string };

const userLinks: NavItem[] = [
  { href: "/dashboard", label: "Today", icon: "◈" },
  { href: "/notifications", label: "Inbox", icon: "✉" },
  { href: "/ask", label: "Ask", icon: "◎" },
  { href: "/track-record", label: "Track record", icon: "◔" },
  { href: "/agents", label: "Committee", icon: "⚗" },
  { href: "/macro", label: "Economy", icon: "◷" },
  { href: "/developers", label: "API", icon: "⌘" },
  { href: "/reports", label: "Reports", icon: "▤" },
  { href: "/onboarding", label: "Setup", icon: "✦" },
];

const ICONS: Record<string, React.ReactNode> = {
  "/dashboard": <><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></>,
  "/notifications": <><path d="M4 5h16v14H4z"/><path d="M4 13h5l1 3h4l1-3h5"/></>,
  "/ask": <><path d="M4 5h16v11H11l-5 4v-4H4z"/></>,
  "/track-record": <><path d="M4 16l5-5 4 3 7-8M4 20h16"/></>,
  "/agents": <><circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6"/></>,
  "/developers": <path d="M8 7 3 12l5 5M16 7l5 5-5 5"/>,
  "/macro": <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></>,
  "/reports": <><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/></>,
  "/onboarding": <><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></>,
};

function NavIcon({ href }: { href: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[href]}
    </svg>
  );
}

// The phone tab bar holds the first five; the rest stay reachable from the top bar.
const tabLinks = userLinks.slice(0, 5);
const moreLinks = userLinks.slice(5);

const adminLinks: NavItem[] = [
  { href: "/admin/strategy", label: "Strategy", icon: "✧" },
  { href: "/admin/traction", label: "Traction", icon: "↗" },
  { href: "/admin/users", label: "Users", icon: "☺" },
  { href: "/admin/studio", label: "Daily Studio", icon: "✎" },
  { href: "/admin/agents", label: "Agent Factory", icon: "⚗" },
  { href: "/admin/orchestrations", label: "Orchestrations", icon: "⟳" },
  { href: "/admin/paper", label: "Paper Trading", icon: "◔" },
  { href: "/admin/reports", label: "Report Builder", icon: "▤" },
  { href: "/admin/observability", label: "Observability", icon: "≡" },
];

// /reports and /reports/[id] are intentionally public — preserve that
// even though this shell otherwise gates the (app) route group.
function isPublicPath(pathname: string): boolean {
  return pathname === "/reports" || pathname.startsWith("/reports/");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { token, role, loading, logout } = useAuth();
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const isAdmin = !!token && role === "admin";

  useEffect(() => {
    if (!loading && !token && !isPublicPath(pathname)) {
      router.replace("/login");
    }
  }, [loading, token, pathname, router]);

  if (loading) {
    return <p className="py-sp10 text-center text-[13px] text-t3">Loading…</p>;
  }

  if (!token && !isPublicPath(pathname)) {
    return <p className="py-sp10 text-center text-[13px] text-t3">Redirecting to sign in…</p>;
  }

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh self-start overflow-y-auto overscroll-contain flex-col gap-sp1 border-r border-border bg-bg1/90 p-sp3 md:flex">
        <Link href="/" className="mb-sp6 flex items-center gap-sp3 px-sp3 py-sp2">
          <svg width="34" height="34" viewBox="4 4 56 56" fill="none" stroke="currentColor" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-teal">
            <path d="M50 18.4 32 8 11.2 20V44L32 56 52.8 44V31L34 41.8" />
          </svg>
          <div className="text-[20px] font-bold tracking-tight text-t1">GlassBox</div>
        </Link>

        <div className="px-sp3 pb-sp2 text-[10px] font-bold uppercase tracking-wide text-t4">
          Overview
        </div>
        <nav className="flex flex-col gap-sp1">
          {userLinks.map((l) => (
            <SidebarLink key={l.href} item={l} active={pathname.startsWith(l.href)} />
          ))}
        </nav>

        {isAdmin && (
          <>
            <div className="mt-sp4 px-sp3 pb-sp2 text-[10px] font-bold uppercase tracking-wide text-t4">
              Admin
            </div>
            <nav className="flex flex-col gap-sp1">
              {adminLinks.map((l) => (
                <SidebarLink key={l.href} item={l} active={pathname.startsWith(l.href)} />
              ))}
            </nav>
          </>
        )}

        <div className="mt-auto pt-sp4">
          {token ? (
            <button
              onClick={() => {
                logout();
                router.push("/");
              }}
              className="flex w-full items-center gap-sp3 rounded-r2 border border-border bg-panel px-sp3 py-sp3 text-left transition-colors hover:border-border2"
            >
              <div className="grid h-[32px] w-[32px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-teal text-[12px] font-bold text-bg">
                {(role ?? "?")[0].toUpperCase()}
              </div>
              <div>
                <div className="text-[12px] font-semibold text-t1">Sign Out</div>
                <div className="text-[10px] text-t3">{role}</div>
              </div>
            </button>
          ) : (
            <Link href="/login" className="btn btn-primary w-full justify-center">
              Sign In
            </Link>
          )}
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <div className="glass-nav sticky top-0 z-40 flex flex-wrap items-center gap-x-sp4 gap-y-sp2 px-sp5 py-sp3">
          <Link href="/" className="text-[15px] font-bold text-t1 md:hidden">GlassBox</Link>
          <nav aria-label="More" className="order-last flex w-full overflow-x-auto whitespace-nowrap gap-sp3 text-[13px] md:hidden">
            {(token ? moreLinks : []).map((l) => (
              <Link key={l.href} href={l.href} className="py-sp2 text-t2">{l.label}</Link>
            ))}
          </nav>
          <div className="flex-1" />
          <NotificationBell />
          <ThemeToggle />
          {/* Always visible regardless of viewport -- the sidebar's own
              sign-out (below) is desktop-only (md:flex), so this is the
              one sign-out control every page and every screen size can
              reach. See admin/layout.tsx, which used to have its own
              separate always-visible sign-out button -- removed in favor
              of this one so there's a single, global, non-duplicated
              control rather than one that only happened to be reachable
              from admin pages. */}
          {token && (
            <button
              onClick={() => {
                logout();
                router.push("/");
              }}
              className="btn btn-ghost text-[12px]"
            >
              Sign Out
            </button>
          )}
        </div>
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-sp5 py-sp6 pb-[calc(84px+env(safe-area-inset-bottom))] md:pb-sp6">{children}</main>
        {token && (
          <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-panel px-sp1 pb-[max(8px,env(safe-area-inset-bottom))] pt-1 md:hidden">
            {tabLinks.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 text-[13px] ${active ? "font-bold text-teal" : "text-t2"}`}
                >
                  <NavIcon href={l.href} />
                  {l.label === "Track record" ? "Record" : l.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      className={`relative flex items-center gap-sp3 rounded-r2 px-sp3 py-2 text-[13px] font-medium transition-all duration-150 ${
        active ? "bg-t1 font-semibold text-bg" : "text-t1 hover:bg-bg3"
      }`}
    >
      <span className="grid w-[18px] place-items-center">{ICONS[item.href] ? <NavIcon href={item.href} /> : item.icon}</span>
      {item.label}
    </Link>
  );
}
