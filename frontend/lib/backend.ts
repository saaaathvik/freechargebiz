import { NextRequest } from "next/server";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://freechargebiz-backend.onrender.com";

// Forward the caller's IP so the backend can rate-limit per user instead of per proxy.
export function forwardedHeaders(request: NextRequest): Record<string, string> {
    const forwardedFor = request.headers.get("x-forwarded-for");
    return forwardedFor ? { "X-Forwarded-For": forwardedFor } : {};
}

// The backend may return plain text (e.g. a 502 from Render while waking up).
export async function readJson(res: Response): Promise<Record<string, unknown>> {
    const text = await res.text();
    try {
        return JSON.parse(text);
    } catch {
        return { detail: text || res.statusText };
    }
}
