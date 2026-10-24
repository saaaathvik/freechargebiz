"use client";

import { useEffect, useState } from "react";
import { checkBackendHealth } from "@/lib/api";

type Status = "checking" | "waking" | "ready";

// Only show the modal if the health check is slower than this.
const SHOW_DELAY_MS = 1500;
const POLL_INTERVAL_MS = 5000;

export default function BackendStatusModal() {
    const [status, setStatus] = useState<Status>("checking");
    const [visible, setVisible] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let pollTimer: ReturnType<typeof setTimeout>;
        const showTimer = setTimeout(() => {
            if (!cancelled) setVisible(true);
        }, SHOW_DELAY_MS);

        const check = async () => {
            const ok = await checkBackendHealth();
            if (cancelled) return;
            if (ok) {
                clearTimeout(showTimer);
                setStatus("ready");
                return;
            }
            setStatus("waking");
            setVisible(true);
            pollTimer = setTimeout(check, POLL_INTERVAL_MS);
        };
        check();

        return () => {
            cancelled = true;
            clearTimeout(showTimer);
            clearTimeout(pollTimer);
        };
    }, []);

    // Close shortly after the backend comes up so the user sees the "ready" state.
    useEffect(() => {
        if (status === "ready" && visible) {
            const t = setTimeout(() => setDismissed(true), 1500);
            return () => clearTimeout(t);
        }
    }, [status, visible]);

    if (!visible || dismissed) return null;

    const isReady = status === "ready";

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 px-4 animate-[fadeInUp_0.2s_ease-out_forwards]">
            <div role="dialog" aria-live="polite" className="bg-white rounded-2xl shadow-lg border border-fc-border border-t-2 border-t-fc-orange max-w-sm w-full p-6 text-center">
                <div className="flex justify-center mb-4">
                    {isReady ? (
                        <div className="w-10 h-10 rounded-full bg-fc-orange flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    ) : (
                        <div className="w-10 h-10 border-4 border-fc-orange border-t-transparent rounded-full animate-spin"></div>
                    )}
                </div>
                <h2 className="text-lg font-bold text-fc-black mb-2">
                    {isReady ? "All set!" : "Warming up the server"}
                </h2>
                <p className="text-sm text-fc-grey leading-relaxed mb-5">
                    {isReady
                        ? "The AI coach is ready to chat."
                        : "Our backend sleeps when it hasn't been used for a while. It's waking up now, so your first response may take up to a minute. After that, replies come back at normal speed."}
                </p>
                {!isReady && (
                    <button
                        onClick={() => setDismissed(true)}
                        className="px-6 py-2.5 bg-fc-orange text-white font-bold text-sm rounded-full hover:bg-fc-orange-hover transition-colors shadow-sm"
                    >
                        Got it
                    </button>
                )}
            </div>
        </div>
    );
}
