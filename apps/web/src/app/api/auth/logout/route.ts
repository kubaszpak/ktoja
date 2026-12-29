import { NextRequest, NextResponse } from "next/server";
import { env } from "../../../../lib/env";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete(env.AUTH_COOKIE_NAME);
  return response;
}
