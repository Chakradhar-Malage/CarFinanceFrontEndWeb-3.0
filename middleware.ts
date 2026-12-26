
import { NextRequest, NextResponse } from "next/server";

const BASE_PATH = "/webbuild";
const LOGIN_PATH = `${BASE_PATH}/SignIn`;

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const appPath = pathname.startsWith(BASE_PATH)
    ? pathname.slice(BASE_PATH.length) || "/"
    : pathname;

  // Allow SignIn.
  if (appPath === "/SignIn" || appPath.startsWith("/SignIn/")) {
    return NextResponse.next();
  }

  // Allow Next.js internal assets.
  if (
    appPath.startsWith("/_next/") ||
    appPath === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Backend APIs are protected independently by Express.
  if (
    appPath === "/api-backend" ||
    appPath.startsWith("/api-backend/")
  ) {
    return NextResponse.next();
  }

  // Allow static resources such as images, fonts and CSS.
  if (/\.[a-zA-Z0-9]+$/.test(appPath)) {
    return NextResponse.next();
  }

  const backendUrl = process.env.AUTH_BACKEND_URL;

  if (!backendUrl) {
    console.error("AUTH_BACKEND_URL is not configured.");

    return new NextResponse("Authentication service unavailable.", {
      status: 503,
    });
  }

  try {
    const response = await fetch(
      `${backendUrl.replace(/\/$/, "")}/auth/session`,
      {
        method: "GET",
        headers: {
          cookie: request.headers.get("cookie") || "",
        },
        cache: "no-store",
      }
    );

    if (response.ok) {
      const session = await response.json();

      if (session.authenticated === true) {
        return NextResponse.next();
      }
    }
  } catch (error) {
    console.error("Session validation failed:", error);
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = LOGIN_PATH;
  loginUrl.search = "";

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
