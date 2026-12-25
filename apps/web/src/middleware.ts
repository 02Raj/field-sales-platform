import { NextResponse } from "next/server";

// Marketing site only. No auth session and no product routes.
export function middleware() {
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|favicon.ico|.*\\.(?:png|svg|jpg|css|woff2?|webmanifest)$).*)"] };
