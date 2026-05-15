import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth-token";

const protectedPrefixes = [
  "/dashboard",
  "/regulations",
  "/upload",
  "/tasks",
  "/departments",
  "/audit",
  "/assistant",
  "/analytics",
  "/admin",
  "/settings"
];

export async function middleware(req: NextRequest) {
  const isProtected = protectedPrefixes.some((prefix) => req.nextUrl.pathname.startsWith(prefix));
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return NextResponse.redirect(new URL("/login", req.url));

  try {
    await verifyAuthToken(token);
    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(new URL("/login", req.url));
    response.cookies.delete(AUTH_COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/regulations/:path*",
    "/upload/:path*",
    "/tasks/:path*",
    "/departments/:path*",
    "/audit/:path*",
    "/assistant/:path*",
    "/analytics/:path*",
    "/admin/:path*",
    "/settings/:path*"
  ]
};
