import { NextRequest, NextResponse } from "next/server";
import { defaultLocale } from "@/lib/i18n";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth";

// Existing locale/admin routing guard plus API-only CORS and preflight support.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const origin = request.headers.get("origin");
  const allowed = process.env.API_CORS_ORIGIN;

  if (pathname === "/") return NextResponse.redirect(new URL(`/${defaultLocale}/`, request.url));

  const localeAdminMatch = pathname.match(/^\/(fa|en|ru)(\/admin.*)?$/);
  if (localeAdminMatch && localeAdminMatch[2]) {
    const target = localeAdminMatch[2];
    return NextResponse.redirect(new URL(target.endsWith("/") ? target : `${target}/`, request.url));
  }

  const adminPath = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (adminPath.startsWith("/admin") && adminPath !== "/admin/login") {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    if (!token || !(await verifyToken(token))) return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (pathname.startsWith("/api/v1") && request.method === "OPTIONS") {
    const response = new NextResponse(null, { status: 204 });
    if (origin && allowed && origin === allowed) {
      response.headers.set("Access-Control-Allow-Origin", origin);
      response.headers.set("Access-Control-Allow-Credentials", "true");
      response.headers.set("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");
      response.headers.set("Access-Control-Allow-Headers", "Content-Type, X-Request-Id");
    }
    return response;
  }

  const response = NextResponse.next();
  if (pathname.startsWith("/api/v1") && origin && allowed && origin === allowed) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Vary", "Origin");
  }
  return response;
}

export const config = {
  matcher: ["/", "/admin/:path*", "/fa/admin", "/fa/admin/:path*", "/en/admin", "/en/admin/:path*", "/ru/admin", "/ru/admin/:path*", "/api/v1/:path*"],
};

export const runtime = "nodejs";
