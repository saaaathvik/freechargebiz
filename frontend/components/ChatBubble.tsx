"use client";

import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ChartRenderer from "./ChartRenderer";

interface ChatBubbleProps {
    content: string;
    isUser: boolean;
    animate?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chart?: any;
}

export default function ChatBubble({ content, isUser, animate = false, chart }: ChatBubbleProps) {
    const [copied, setCopied] = useState(false);
    const [displayedContent, setDisplayedContent] = useState(animate && !isUser ? "" : content);
    const [isDoneAnimating, setIsDoneAnimating] = useState(!animate || isUser);

    useEffect(() => {
        if (!animate || isUser) return;

        let i = 0;
        // 200 chars per second (4 chars every 20ms)
        const chunkSize = 4;
        const intervalId = setInterval(() => {
            i += chunkSize;
            if (i >= content.length) {
                setDisplayedContent(content);
                setIsDoneAnimating(true);
                clearInterval(intervalId);
            } else {
                setDisplayedContent(content.slice(0, i));
            }

            // Auto-scroll while animating
            const scrollContainer = document.querySelector('.overflow-y-auto');
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
            }
        }, 20);

        return () => clearInterval(intervalId);
    }, [content, animate, isUser]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(content);
        } catch {
            const textarea = document.createElement("textarea");
            textarea.value = content;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand("copy");
            document.body.removeChild(textarea);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className={`flex flex-col w-full mb-6 ${isUser ? "items-end" : "items-start"}`}>
            <div
                className={`opacity-0 translate-y-2 animate-[fadeInUp_0.3s_ease-out_forwards] ${isUser
                    ? "px-5 py-3 text-[15px] leading-relaxed shadow-sm bg-fc-orange text-white rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl max-w-[85%] sm:max-w-[70%]"
                    : "text-[15px] leading-relaxed text-fc-black w-full"
                    }`}
            >
                {isUser ? (
                    <p className="whitespace-pre-wrap">{content}</p>
                ) : (
                    <>
                        <div className="ai-response prose max-w-none prose-p:mb-5 prose-p:mt-0 prose-p:leading-[1.7] prose-ul:my-3 prose-li:my-1 prose-li:leading-relaxed prose-headings:mt-4 prose-headings:mb-2 prose-a:text-fc-orange prose-strong:text-fc-black prose-table:w-full prose-table:my-4 prose-table:text-sm prose-td:p-2 prose-td:border prose-td:border-fc-border prose-th:p-2 prose-th:border prose-th:border-fc-border prose-th:bg-fc-input prose-th:text-left">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{displayedContent}</ReactMarkdown>
                        </div>
                        {chart && <ChartRenderer chart={chart} />}
                    </>
                )}
            </div>
            {isDoneAnimating && (
                <button
                    onClick={handleCopy}
                    className={`mt-3 px-1.5 py-1 rounded transition-all duration-300 ease-in-out ${isUser ? "mr-1" : "ml-1"} hover:bg-fc-border/50`}
                    title="Copy message"
                >
                    <svg
                        className={`w-3.5 h-3.5 transition-all duration-300 ease-in-out ${copied ? "text-fc-grey scale-110" : "text-fc-grey/60 hover:text-fc-grey"}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        {copied ? (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        )}
                    </svg>
                </button>
            )}
        </div>
    );
}
