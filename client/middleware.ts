import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { USER_ROLES, type UserRole } from "@/config/roles";
import { authRoutes, routes } from "@/config/routes";
import { canAccessRoute } from "@/lib/auth/rbac";
import { getAuthCookieName, getRoleCookieName } from "@/lib/auth/token";

function normalizeRole(role: string | undefined): UserRole {
  const value = role?.toLowerCase() as UserRole | undefined;
  return value && USER_ROLES.includes(value) ? value : "user";
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(getAuthCookieName())?.value;
  const role = normalizeRole(request.cookies.get(getRoleCookieName())?.value);

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
  const isProtectedRoute = pathname.startsWith(routes.dashboard);

  if (isProtectedRoute && !token) {
    const loginUrl = new URL(routes.login, request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL(routes.dashboard, request.url));
  }

  if (token && pathname.startsWith(routes.dashboard) && !canAccessRoute(role, pathname)) {
    return NextResponse.redirect(new URL(routes.unauthorized, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/unauthorized",
  ],
};
