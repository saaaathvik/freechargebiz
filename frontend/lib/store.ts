import { UserProfile, Portfolio } from "./types";

export function saveOnboardingData(profile: UserProfile, portfolio: Portfolio) {
    if (typeof window !== "undefined") {
        sessionStorage.setItem("profile", JSON.stringify(profile));
        sessionStorage.setItem("portfolio", JSON.stringify(portfolio));
        sessionStorage.removeItem("skipped_onboarding");
    }
}

// Returns null profile/portfolio when the user hasn't filled in onboarding.
export function getOnboardingData(): { profile: UserProfile | null; portfolio: Portfolio | null } {
    if (typeof window !== "undefined") {
        const profile = sessionStorage.getItem("profile");
        const portfolio = sessionStorage.getItem("portfolio");
        return {
            profile: profile ? (JSON.parse(profile) as UserProfile) : null,
            portfolio: portfolio ? (JSON.parse(portfolio) as Portfolio) : null,
        };
    }
    return { profile: null, portfolio: null };
}

export function skipOnboarding() {
    if (typeof window !== "undefined") {
        sessionStorage.removeItem("profile");
        sessionStorage.removeItem("portfolio");
        sessionStorage.setItem("skipped_onboarding", "true");
        ensureSessionId();
    }
}

export function hasSkippedOnboarding(): boolean {
    if (typeof window !== "undefined") {
        return sessionStorage.getItem("skipped_onboarding") === "true";
    }
    return false;
}

export function saveSessionId(id: string) {
    if (typeof window !== "undefined") {
        sessionStorage.setItem("session_id", id);
    }
}

export function getSessionId(): string {
    if (typeof window !== "undefined") {
        return sessionStorage.getItem("session_id") || "";
    }
    return "";
}

// Reuses the current session so editing the profile keeps the chat history.
export function ensureSessionId(): string {
    const existing = getSessionId();
    if (existing) return existing;
    const id = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 15);
    saveSessionId(id);
    return id;
}

export function saveMessages<T>(messages: T[]) {
    if (typeof window !== "undefined") {
        sessionStorage.setItem("messages", JSON.stringify(messages));
    }
}

export function getMessages<T>(): T[] {
    if (typeof window !== "undefined") {
        try {
            return JSON.parse(sessionStorage.getItem("messages") || "[]") as T[];
        } catch {
            return [];
        }
    }
    return [];
}
