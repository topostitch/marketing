import { NextResponse } from "next/server";

export function proxy() {
  return NextResponse.json({ error: "Not found." }, { status: 404 });
}

export const config = {
  matcher: ["/api/cart/:path*", "/api/stripe/:path*", "/api/order/:path*", "/api/interests", "/llms.txt"],
};
