// /types/intj 같은 소문자 유형 코드는 대문자 URL로 301 (PRD 5.6)
import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const m = req.nextUrl.pathname.match(/^\/types\/([A-Za-z]{4})$/);
  if (m && m[1] !== m[1]!.toUpperCase()) {
    const url = req.nextUrl.clone();
    url.pathname = `/types/${m[1]!.toUpperCase()}`;
    return NextResponse.redirect(url, 301);
  }
  return NextResponse.next();
}

export const config = { matcher: "/types/:code" };
