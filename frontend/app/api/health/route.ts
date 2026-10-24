import { NextResponse } from "next/server";
import { API_URL } from "@/lib/backend";

export const dynamic = "force-dynamic";

// Pinging the backend also wakes it up if Render has spun it down.
export async function GET() {
    try {
        const res = await fetch(`${API_URL}/`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
        if (res.ok) {
            return NextResponse.json({ status: "ready" });
        }
    } catch {
        // Timed out or connection refused: the backend is still starting.
    }
    return NextResponse.json({ status: "waking" }, { status: 503 });
}
