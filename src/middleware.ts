import { NextRequest, NextResponse } from "next/server";

const PUBLIC = ["/login", "/forgot-password"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((r) => pathname.startsWith(r))) return NextResponse.next();

  const session =
    req.cookies.get("__Secure-aura.session_token")?.value ||
    req.cookies.get("aura.session_token")?.value;

  if (!session) return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons|manifest.json|sw.js|workbox).*)"],
};
