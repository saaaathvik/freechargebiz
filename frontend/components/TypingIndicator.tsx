import React from "react";

export default function TypingIndicator() {
    return (
        <div className="flex flex-col w-full mb-4 items-start">
            <div className="max-w-[85%] sm:max-w-[70%] px-5 py-4 shadow-sm bg-fc-ai-bg text-fc-black rounded-tr-2xl rounded-tl-2xl rounded-br-2xl flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-fc-orange animate-bounce" style={{ animationDelay: "0ms" }}></div>
                <div className="w-2 h-2 rounded-full bg-fc-orange animate-bounce" style={{ animationDelay: "150ms" }}></div>
                <div className="w-2 h-2 rounded-full bg-fc-orange animate-bounce" style={{ animationDelay: "300ms" }}></div>
            </div>
        </div>
    );
}
