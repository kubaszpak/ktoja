import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForToken } from "../../../../lib/cognito";
import { env } from "../../../../lib/env";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const token = await exchangeCodeForToken(code);
  const response = NextResponse.redirect(new URL("/dashboard", request.url));
  response.cookies.set(env.AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return response;
}
