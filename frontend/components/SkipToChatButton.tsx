"use client";

import { useRouter } from "next/navigation";
import { skipOnboarding, getOnboardingData } from "@/lib/store";

export default function SkipToChatButton({ className, label = "Skip and go straight to chat →" }: { className?: string; label?: string }) {
    const router = useRouter();

    const handleSkip = () => {
        // Don't wipe a profile the user already filled in.
        if (!getOnboardingData().profile) skipOnboarding();
        router.push("/chat");
    };

    return (
        <button type="button" onClick={handleSkip} className={className}>
            {label}
        </button>
    );
}
