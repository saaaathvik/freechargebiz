import { NextRequest, NextResponse } from "next/server";
import { API_URL, forwardedHeaders, readJson } from "@/lib/backend";

// Allow time for a Render cold start on the first request.
export const maxDuration = 60;

export async function POST(request: NextRequest) {
    const body = await request.json();
    try {
        const res = await fetch(`${API_URL}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json", ...forwardedHeaders(request) },
            body: JSON.stringify(body),
        });
        const data = await readJson(res);
        const headers: Record<string, string> = {};
        const retryAfter = res.headers.get("retry-after");
        if (retryAfter) headers["Retry-After"] = retryAfter;
        return NextResponse.json(data, { status: res.status, headers });
    } catch {
        return NextResponse.json({ detail: "Unable to reach the server." }, { status: 503 });
    }
}
