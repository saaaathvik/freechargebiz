import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const session_id = searchParams.get("session_id") || "";
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://freechargebiz-backend.onrender.com";
    const res = await fetch(`${API_URL}/reset?session_id=${session_id}`, {
        method: "POST",
    });
    const data = await res.json();
    return NextResponse.json(data);
}
