"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Admin shell (2026-11-29 redesign): brand sidebar on desktop, top bar on
// mobile. The login page renders bare — no chrome.

const NAV = [
  {
    href: "/admin",
    label: "داشبورد",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
        <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    href: "/admin/content",
    label: "متن‌ها و تصاویر",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
        <rect x="3" y="4" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 13l4-4 3 3 3-3 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="13.5" cy="7.5" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    href: "/admin/products",
    label: "محصولات",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
        <path d="M10 2.5l6 3v6l-6 3-6-3v-6l6-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M4 5.5l6 3 6-3M10 8.5v6.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: "/admin/articles",
    label: "مقالات",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
        <rect x="4" y="2.5" width="12" height="15" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 6.5h6M7 9.5h6M7 12.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/admin/messages",
    label: "فرم‌های تماس",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
        <rect x="2.5" y="4" width="15" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 6l7 5 7-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === "/admin" || pathname === "/admin/" : pathname.startsWith(href);
}

export default function AdminChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";

  if (pathname === "/admin/login" || pathname === "/admin/login/") {
    return <>{children}</>;
  }

  async function logout() {
    await fetch("/api/admin/logout/", { method: "POST" });
    window.location.href = "/admin/login";
  }

  const navLinks = (
    <nav className="flex flex-col gap-1" aria-label="ناوبری پنل">
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              active ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/6 hover:text-white"
            }`}
          >
            {active && <span className="absolute inset-y-2 right-0 w-0.5 rounded-full bg-[#E3C978]" aria-hidden="true" />}
            <span className={active ? "text-[#E3C978]" : ""}>{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen lg:flex lg:flex-row-reverse">
      {/* sidebar — desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-[#143824] p-5 lg:flex">
        <div>
          <div className="flex items-center gap-2.5 px-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/25" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <path d="M12 3v18M12 12c0-4 3-7 7-7 0 4-3 7-7 7Zm0 0c0-4-3-7-7-7 0 4 3 7 7 7Z" stroke="#E3C978" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>
              <span className="block text-base font-extrabold leading-5 text-white">هوشمند آذین</span>
              <span className="block text-[11px] text-white/60">پنل مدیریت محتوا</span>
            </span>
          </div>
          <div className="mt-7">{navLinks}</div>
        </div>
        <div className="space-y-1">
          <Link
            href="/fa/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/60 transition hover:bg-white/6 hover:text-white"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path d="M12.5 4l-5 6 5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M7.5 10h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            مشاهده سایت
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/60 transition hover:bg-white/6 hover:text-white"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path d="M8 3H5a2 2 0 00-2 2v10a2 2 0 002 2h3M12.5 6.5L16 10l-3.5 3.5M16 10H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            خروج از پنل
          </button>
          <p className="px-3 pt-3 text-[10px] leading-4 text-white/35">
            تغییر محتوا فقط داده‌ها را عوض می‌کند؛ طراحی و ریسپانسیو سایت دست‌نخورده می‌ماند.
          </p>
        </div>
      </aside>

      {/* mobile top bar */}
      <div className="sticky top-0 z-40 bg-[#143824] lg:hidden">
        <div className="flex items-center justify-between px-4 pt-3">
          <span className="text-sm font-extrabold text-white">هوشمند آذین — پنل مدیریت</span>
          <button type="button" onClick={logout} className="rounded-lg border border-white/25 px-3 py-1 text-xs font-semibold text-white/80">
            خروج
          </button>
        </div>
        <nav className="mt-2 flex items-center gap-1 overflow-x-auto px-3 pb-2" aria-label="ناوبری پنل">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active ? "bg-white/15 text-white" : "text-white/65"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href="/fa/" className="whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold text-white/65">
            سایت
          </Link>
        </nav>
      </div>

      {/* content */}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
