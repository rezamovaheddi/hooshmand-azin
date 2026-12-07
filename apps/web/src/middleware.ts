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
  matcher: ["/", "/admin/:path*"],
};

export const runtime = "nodejs";

void locales;
