import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js Middleware — HARDEN
 *
 * Protects mutable API endpoints:
 *   POST /api/pipeline → requires X-Pipeline-Key
 *
 * Read-only endpoints (GET) remain public.
 */
export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Only protect POST to /api/pipeline
    if (pathname.startsWith("/api/pipeline") && request.method === "POST") {
        const key = process.env.PIPELINE_API_KEY;
        if (key) {
            const provided = request.headers.get("x-pipeline-key");
            if (provided !== key) {
                return NextResponse.json(
                    { error: "Unauthorized. Provide X-Pipeline-Key header." },
                    { status: 401 }
                );
            }
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: "/api/:path*",
};
