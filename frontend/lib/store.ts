import { UserProfile, Portfolio } from "./types";

export function saveOnboardingData(profile: UserProfile, portfolio: Portfolio) {
    if (typeof window !== "undefined") {
        sessionStorage.setItem("profile", JSON.stringify(profile));
        sessionStorage.setItem("portfolio", JSON.stringify(portfolio));
    }
}

export function getOnboardingData() {
    if (typeof window !== "undefined") {
        return {
            profile: JSON.parse(sessionStorage.getItem("profile") || "{}") as UserProfile,
            portfolio: JSON.parse(sessionStorage.getItem("portfolio") || "{}") as Portfolio,
        };
    }
    return { profile: {} as UserProfile, portfolio: {} as Portfolio };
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
