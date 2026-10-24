import { NextRequest, NextResponse } from "next/server";
import { API_URL, forwardedHeaders, readJson } from "@/lib/backend";

export async function POST(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const session_id = searchParams.get("session_id") || "";
    try {
        const res = await fetch(`${API_URL}/reset?session_id=${encodeURIComponent(session_id)}`, {
            method: "POST",
            headers: forwardedHeaders(request),
        });
        const data = await readJson(res);
        return NextResponse.json(data, { status: res.status });
    } catch {
        return NextResponse.json({ detail: "Unable to reach the server." }, { status: 503 });
    }
}
