"use client";

import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ChartRenderer from "./ChartRenderer";

interface ChatBubbleProps {
    content: string;
    isUser: boolean;
    animate?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chart?: any;
    onAnimationComplete?: () => void;
}

// Reveal at least this fast, but never take longer than MAX_DURATION_MS overall.
const MIN_CHARS_PER_SECOND = 300;
const MAX_DURATION_MS = 5000;
// ~30fps is smooth for text and halves the markdown re-parsing cost.
const FRAME_INTERVAL_MS = 33;

// Move the cut forward to a word boundary, and past any table so it appears whole.
function snapCut(content: string, n: number): number {
    if (n >= content.length) return content.length;
    const lineStart = content.lastIndexOf("\n", n - 1) + 1;
    if (content[lineStart] === "|") {
        let end = content.indexOf("\n", n);
        while (end !== -1 && content[end + 1] === "|") {
            end = content.indexOf("\n", end + 1);
        }
        return end === -1 ? content.length : end;
    }
    const nextSpace = content.slice(n).search(/\s/);
    return nextSpace === -1 ? content.length : n + nextSpace;
}

// Avoid flashing raw "**" while a bold span is half typed.
function closeMarkdown(text: string): string {
    const markers = text.split("**").length - 1;
    if (markers % 2 === 0) return text;
    return text.endsWith("**") ? text.slice(0, -2) : text + "**";
}

const CHART_BELOW = /\b(chart|graph|visuali[sz]ation)\b[^\n]*\bbelow\b|\bbelow\b[^\n]*\b(chart|graph|visuali[sz]ation)\b/i;
const CHART_ABOVE = /\b(chart|graph|visuali[sz]ation)\b[^\n]*\babove\b|\babove\b[^\n]*\b(chart|graph|visuali[sz]ation)\b/i;

// Place the chart where the reply refers to it ("the chart below/above"),
// otherwise after the first paragraph, so it draws while the rest is typing.
// Positions late in the reply are skipped so the chart still shows up mid-typing.
function chartPosition(content: string, hasChart: boolean): number {
    if (!hasChart) return content.length;
    const early = (i: number) => i >= 0 && i < content.length * 0.8;

    const below = content.search(CHART_BELOW);
    if (below !== -1) {
        const end = content.indexOf("\n\n", below);
        if (early(end)) return end;
    }
    const above = content.search(CHART_ABOVE);
    if (above !== -1) {
        const start = content.lastIndexOf("\n\n", above);
        if (start > 0 && early(start)) return start;
    }
    const breakAt = content.indexOf("\n\n");
    return breakAt > 0 && early(breakAt) ? breakAt : 0;
}

export default function ChatBubble({ content, isUser, animate = false, chart, onAnimationComplete }: ChatBubbleProps) {
    const shouldAnimate = animate && !isUser;
    const [copied, setCopied] = useState(false);
    const [shown, setShown] = useState(shouldAnimate ? 0 : content.length);
    const isDoneAnimating = shown >= content.length;

    const onComplete = useRef(onAnimationComplete);
    useEffect(() => {
        onComplete.current = onAnimationComplete;
    });

    useEffect(() => {
        if (!shouldAnimate) return;

        const charsPerMs = Math.max(MIN_CHARS_PER_SECOND / 1000, content.length / MAX_DURATION_MS);
        let start: number | null = null;
        let lastUpdate = 0;
        let frame = requestAnimationFrame(function tick(now) {
            if (start === null) start = now;
            if (now - lastUpdate >= FRAME_INTERVAL_MS) {
                lastUpdate = now;
                const next = snapCut(content, Math.floor((now - start) * charsPerMs));
                setShown(next);
                if (next >= content.length) {
                    onComplete.current?.();
                    return;
                }
            }
            frame = requestAnimationFrame(tick);
        });

        return () => cancelAnimationFrame(frame);
    }, [content, shouldAnimate]);

    const chartAt = chartPosition(content, !!chart);
    const intro = closeMarkdown(content.slice(0, Math.min(shown, chartAt)));
    const rest = shown > chartAt ? closeMarkdown(content.slice(chartAt, shown)) : "";
    const showChart = !!chart && shown >= chartAt;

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
                        {intro && <Markdown text={intro} />}
                        {showChart && <ChartRenderer chart={chart} animate={shouldAnimate} />}
                        {rest && <Markdown text={rest} />}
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

function Markdown({ text }: { text: string }) {
    return (
        <div className="ai-response prose max-w-none prose-p:mb-5 prose-p:mt-0 prose-p:leading-[1.7] prose-ul:my-3 prose-li:my-1 prose-li:leading-relaxed prose-headings:mt-4 prose-headings:mb-2 prose-a:text-fc-orange prose-strong:text-fc-black prose-table:w-full prose-table:my-4 prose-table:text-sm prose-td:p-2 prose-td:border prose-td:border-fc-border prose-th:p-2 prose-th:border prose-th:border-fc-border prose-th:bg-fc-input prose-th:text-left">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
        </div>
    );
}
