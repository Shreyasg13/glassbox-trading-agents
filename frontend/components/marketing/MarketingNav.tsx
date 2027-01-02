"use client";

import logo from "@/public/logo-mark.png";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";

// Absolute "/#section" hrefs, not bare "#section" -- this nav also renders
// on /login and /signup (see app/login/page.tsx, app/signup/page.tsx), and
// a bare hash href only ever scrolls within the CURRENT page. From those
// pages a bare "#how-it-works" just appends the hash to /login with
// nothing there to scroll to. "/#how-it-works" + next/link's Link (not a
// plain <a>) navigates to the homepage first when needed, then scrolls --
// and still does an in-page scroll with no full reload when already on it.
const links = [
  { href: "/#how", label: "How it works" },
  { href: "/#lenses", label: "Agents" },
  { href: "/#technology", label: "Technology" },
  { href: "/blog", label: "Casebook" },
  { href: "/error-rate", label: "Error rate" },
];

export function MarketingNav() {
  const [active, setActive] = useState<string | null>(null);
  const pathname = usePathname();
  const isActive = (href: string) => active === href || (href === "/blog" && pathname.startsWith("/blog"));

  useEffect(() => {
    // Section links are "/#id" -- strip the leading "/#" (2 chars), not just "#". "/blog" is a page, not a section.
    const ids = links.filter((l) => l.href.startsWith("/#")).map((l) => l.href.slice(2));
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActive(`/#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="glass-nav sticky top-0 z-50 flex h-[84px] items-center gap-sp2 px-sp4 sm:gap-sp4 sm:px-sp6 md:h-[100px] md:gap-sp6 md:px-sp10">
      <Link href="/" aria-label="GlassBox home" className="flex shrink-0 items-center gap-sp2 text-[20px] font-semibold text-t1" style={{ fontFamily: "var(--display)" }}>
        <svg width="34" height="34" viewBox="4 4 56 56" fill="none" stroke="currentColor" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-teal">
          <path d="M50 18.4 32 8 11.2 20V44L32 56 52.8 44V31L34 41.8" />
        </svg>
        <span className="hidden min-[400px]:inline">GlassBox</span>
      </Link>

      <div className="hidden items-center gap-sp5 lg:flex">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`relative whitespace-nowrap text-[13px] font-medium transition-colors ${
              isActive(l.href) ? "text-teal" : "text-t2 hover:text-t1"
            }`}
          >
            {l.label}
            <span
              className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left rounded-full bg-teal transition-transform duration-200 ease-glass ${
                isActive(l.href) ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </Link>
        ))}
      </div>

      <div className="flex-1" />

      <Link
        href="/blog"
        className="hidden items-center gap-sp2 whitespace-nowrap rounded-r4 border border-teal/20 px-sp3 py-1 text-[11px] font-semibold text-teal hover:border-teal/40 md:flex lg:hidden xl:flex"
      >
        <span className="live-dot" />
        Every committee call, public
      </Link>

      <ThemeToggle />

      <Link href="/login" className="btn btn-ghost shrink-0 whitespace-nowrap max-sm:px-[10px]">
        Sign In
      </Link>
      <Link href="/login" className="btn btn-primary shrink-0 whitespace-nowrap max-sm:px-[10px]">
        Try it free
      </Link>
    </nav>
  );
}
