import { ChatRequest } from "./types";

const API_BASE = "/api";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function sendMessage(req: ChatRequest): Promise<{ reply: string; chart: any | null }> {
    const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
    });
    const data = await res.json();
    return { reply: data.reply, chart: data.chart || null };
}

export async function resetSession(session_id: string): Promise<void> {
    await fetch(`${API_BASE}/reset?session_id=${session_id}`, {
        method: "POST",
    });
}
