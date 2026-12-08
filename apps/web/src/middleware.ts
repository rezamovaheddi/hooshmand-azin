import { NextRequest, NextResponse } from "next/server";
import { locales, defaultLocale } from "@/lib/i18n";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth";

// "/" → default locale (no IP-based forced redirects, §12.2-14).
// /admin/* requires a valid admin session cookie (except the login page).
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL(`/${defaultLocale}/`, request.url));
  }

  // Admin panel is locale-agnostic. If a user lands on /fa/admin/... (or any
  // /<locale>/admin/...), strip the locale prefix so the panel lives at /admin/.
  // Match: /fa/admin/ -> /admin/ ; /fa/admin/login/ -> /admin/login/ ; /fa/admin -> /admin
  const localeAdminMatch = pathname.match(/^\/(fa|en|ru)(\/admin.*)?$/);
  if (localeAdminMatch && localeAdminMatch[1] && localeAdminMatch[2]) {
    // localeAdminMatch[2] is like "/admin/login/" or "/admin" — strip the leading "/" and the locale already matched.
    const adminPart = localeAdminMatch[2]; // e.g. "/admin/login/"
    const target = adminPart; // "/admin/login/" -> "/admin/login/", "/admin" -> "/admin"
    return NextResponse.redirect(new URL(target.endsWith("/") ? target : target + "/", request.url));
  }

  // trailingSlash:true serves /admin/login/ — normalize before the guard, or the
  // login page itself loops (308 → 307 → 308…).
  const adminPath = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (adminPath.startsWith("/admin") && adminPath !== "/admin/login") {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    const ok = token ? await verifyToken(token) : false;
    if (!ok) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*", "/fa/admin", "/fa/admin/:path*", "/en/admin", "/en/admin/:path*", "/ru/admin", "/ru/admin/:path*"],
};

export const runtime = "nodejs";

void locales;
