import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_FILE = /\.(.*)$/;

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Only protect /admin routes (but allow the login page)
  if (pathname.startsWith("/admin")) {
    // Allow the login page
    if (pathname === "/admin/login" || pathname === "/admin/login/") {
      return NextResponse.next();
    }

    // Allow Next.js internals, API routes and public assets
    if (
      pathname.startsWith("/_next") ||
      pathname.startsWith("/api") ||
      pathname.startsWith("/static") ||
      pathname === "/favicon.ico" ||
      PUBLIC_FILE.test(pathname)
    ) {
      return NextResponse.next();
    }

    const token = req.cookies.get("token");

    // If token cookie is missing, redirect to login
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
