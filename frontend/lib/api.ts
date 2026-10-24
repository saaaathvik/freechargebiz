import { ChatRequest } from "./types";

const API_BASE = "/api";

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function sendMessage(req: ChatRequest): Promise<{ reply: string; chart: any | null; followUps: string[] }> {
    const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new ApiError(res.status, typeof data.detail === "string" ? data.detail : "Request failed");
    }
    return { reply: data.reply, chart: data.chart || null, followUps: Array.isArray(data.follow_ups) ? data.follow_ups : [] };
}

export async function resetSession(session_id: string): Promise<void> {
    await fetch(`${API_BASE}/reset?session_id=${encodeURIComponent(session_id)}`, {
        method: "POST",
    });
}

export async function checkBackendHealth(): Promise<boolean> {
    try {
        const res = await fetch(`${API_BASE}/health`, { cache: "no-store" });
        return res.ok;
    } catch {
        return false;
    }
}
