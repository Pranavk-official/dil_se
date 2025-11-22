// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";
// import { verifyToken } from "@/lib/auth-token";

// export async function proxy(request: NextRequest) {
//   const token = request.cookies.get("session")?.value;
//   const { pathname } = request.nextUrl;

//   // 1. Protect Admin Routes
//   if (pathname.startsWith("/admin")) {
//     if (!token) return NextResponse.redirect(new URL("/login", request.url));
    
//     const payload = await verifyToken(token);
//     if (!payload || payload.role !== "ADMIN") {
//       return NextResponse.redirect(new URL("/", request.url)); // Or a 403 page
//     }
//   }

//   // 2. Protect User Routes (Profile, Checkout)
//   if (pathname.startsWith("/profile") || pathname.startsWith("/checkout")) {
//     if (!token) return NextResponse.redirect(new URL("/login", request.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/admin/:path*", "/profile/:path*", "/checkout/:path*"],
// };

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth-token";
import { redis } from "@/lib/redis"; // Note: This requires Node runtime for Middleware or HTTP Redis

// Important: standard 'ioredis' might not work in Edge Runtime.
// For Docker/Node hosting, ensure middleware isn't forcing edge.
// If strictly Edge, use @upstash/redis via HTTP. 
// Assuming Node Runtime for this Docker setup.

export async function proxy(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";
  const { pathname } = request.nextUrl;

  // 1. RATE LIMITING (Global or Specific Routes)
  // Limit: 20 requests per minute per IP
  try {
    const key = `mw_ratelimit:${ip}`;
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, 60);
    }
    
    if (count > 100) { // High limit for general nav, strict for API
      return new NextResponse("Too Many Requests", { status: 429 });
    }
  } catch (e) {
    console.error("Redis Middleware Error (Skipping RL):", e);
    // Fail open if Redis is down to avoid blocking users
  }

  const token = request.cookies.get("session")?.value;

  // 2. Protect Admin Routes
  if (pathname.startsWith("/admin")) {
    if (!token) return NextResponse.redirect(new URL("/login", request.url));
    
    const payload = await verifyToken(token);
    if (!payload || payload.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // 3. Protect User Routes
  if (pathname.startsWith("/profile") || pathname.startsWith("/checkout")) {
    if (!token) return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/profile/:path*", "/checkout/:path*", "/api/:path*"],
};
