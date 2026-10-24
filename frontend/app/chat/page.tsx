"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ChatBubble from "@/components/ChatBubble";
import TypingIndicator from "@/components/TypingIndicator";
import { getOnboardingData, getSessionId, hasSkippedOnboarding, getMessages, saveMessages } from "@/lib/store";
import { sendMessage, resetSession, ApiError } from "@/lib/api";
import { UserProfile, Portfolio } from "@/lib/types";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";

interface Message {
    id: string;
    isUser: boolean;
    content: string;
    animate?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chart?: any;
    followUps?: string[];
}

export default function ChatPage() {
    const router = useRouter();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
    const [sessionId, setSessionId] = useState<string>("");
    const [ready, setReady] = useState(false);

    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [hasStarted, setHasStarted] = useState(false);
    // Follow-up chips appear once the latest reply has finished typing.
    const [followUpsReady, setFollowUpsReady] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const id = getSessionId();
        const data = getOnboardingData();

        if (!id || (!data.profile && !hasSkippedOnboarding())) {
            router.push("/onboarding");
            return;
        }

        setSessionId(id);
        setProfile(data.profile);
        setPortfolio(data.portfolio);

        // Restore the conversation when returning from editing the profile.
        const saved = getMessages<Message>();
        if (saved.length > 0) {
            setMessages(saved.map((m) => ({ ...m, animate: false })));
            setHasStarted(saved.some((m) => m.isUser));
            setFollowUpsReady(true);
        } else {
            setMessages([
                {
                    id: "msg-0",
                    isUser: false,
                    content: data.profile
                        ? "Hello! I'm your AI Wealth Coach. I've reviewed your profile and I'm ready to help you understand financial concepts better. What would you like to explore today?"
                        : "Hello! I'm your AI Wealth Coach. Ask me anything about investing or personal finance. If you'd like answers tailored to your situation, tap \"Edit Profile\" to add your details anytime.",
                    animate: true,
                }
            ]);
        }
        setReady(true);
    }, [router]);

    useEffect(() => {
        if (ready) saveMessages(messages);
    }, [messages, ready]);

    useEffect(() => {
        // Scroll when a message is added; the reply then types out without auto-scrolling.
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const handleSend = async (text: string) => {
        if (!text.trim() || isTyping || !ready) return;

        setHasStarted(true);
        setFollowUpsReady(false);
        const userMsg: Message = {
            id: `msg-${Date.now()}`,
            isUser: true,
            content: text,
        };

        setMessages((prev) => [...prev, userMsg]);
        setInputValue("");
        setIsTyping(true);

        try {
            const { reply, chart, followUps } = await sendMessage({
                session_id: sessionId,
                profile,
                portfolio,
                message: text,
            });

            const aiMsg: Message = {
                id: `msg-${Date.now() + 1}`,
                isUser: false,
                content: reply,
                animate: true,
                chart: chart,
                followUps,
            };
            setMessages((prev) => [...prev, aiMsg]);
        } catch (e) {
            let content = "Sorry, I'm having trouble connecting right now. Please try again later.";
            if (e instanceof ApiError && e.status === 429) {
                content = e.message;
            } else if (e instanceof ApiError && (e.status === 502 || e.status === 503 || e.status === 504)) {
                content = "The server is still waking up or temporarily unavailable. Please try again in a few seconds.";
            }
            const errorMsg: Message = {
                id: `msg-${Date.now() + 1}`,
                isUser: false,
                content,
                animate: true,
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
            if (textareaRef.current) {
                textareaRef.current.style.height = "44px";
            }
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInputValue(e.target.value);
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            const newHeight = Math.min(textareaRef.current.scrollHeight, 128);
            textareaRef.current.style.height = `${newHeight}px`; // Max height ~128px (approx 5 rows)

            // Only show scrolling if we've hit the max height limit
            if (textareaRef.current.scrollHeight > 128) {
                textareaRef.current.style.overflowY = "auto";
            } else {
                textareaRef.current.style.overflowY = "hidden";
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend(inputValue);
        }
    };

    const handleReset = async () => {
        try {
            if (sessionId) {
                await resetSession(sessionId);
            }
        } catch (e) {
            console.error(e);
        }
        sessionStorage.clear();
        router.push("/");
    };

    const handleEditProfile = () => {
        router.push("/onboarding");
    };

    if (!ready) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="w-10 h-10 border-4 border-fc-orange border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    const suggestedPrompts = [
        "How should I start investing?",
        "Suggest investment ideas for my profile",
        "Why are mutual funds better than FDs?"
    ];

    const lastMessage = messages[messages.length - 1];
    const chips = !hasStarted
        ? suggestedPrompts
        : followUpsReady && !isTyping && lastMessage && !lastMessage.isUser
            ? lastMessage.followUps ?? []
            : [];

    const totalPortfolioValue = Object.values(portfolio ?? {}).reduce((acc, curr) => acc + (Number(curr) || 0), 0);
    const hasPortfolio = totalPortfolioValue > 0;

    const portfolioData = Object.entries(portfolio ?? {})
        .map(([key, value]) => ({
            name: key.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase()),
            value: Number(value) || 0
        }))
        .filter(item => item.value > 0);

    const COLORS = {
        Stocks: "#FF6600",
        "Mutual Funds": "#FF8C42",
        "Fixed Deposits": "#4287f5",
        Cash: "#E05500",
        Crypto: "#8a2be2"
    };

    return (
        <div className="flex flex-col h-[100dvh] bg-white overflow-hidden pt-[87px]">
            <div className="fixed top-0 left-0 w-full z-50">
                <Navbar />
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Sidebar (Desktop) */}
                <aside className="hidden md:flex flex-col w-72 border-r border-fc-border bg-white h-full overflow-y-auto">
                    <div className="p-5 flex-1">
                        <h2 className="text-lg font-bold text-fc-black mb-5">Your Profile</h2>

                        {!profile ? (
                            <div className="bg-fc-ai-orange-light rounded-xl p-4">
                                <p className="text-sm font-semibold text-fc-black mb-1">No profile added</p>
                                <p className="text-xs text-fc-grey leading-relaxed">
                                    You&apos;re chatting without a profile. Add your details to get explanations tailored to you.
                                </p>
                            </div>
                        ) : (
                        <div className="space-y-5">
                            <div>
                                <p className="text-[11px] text-fc-grey uppercase tracking-wider font-semibold mb-2">Details</p>
                                <div className="space-y-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-fc-grey">Age</span>
                                        <span className="font-medium text-fc-black">{profile.age} yrs</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-fc-grey">Income</span>
                                        <span className="font-medium text-fc-black">₹{profile.annual_income.toLocaleString("en-IN")}/yr</span>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-fc-border pt-4">
                                <p className="text-[11px] text-fc-grey uppercase tracking-wider font-semibold mb-2">Strategy</p>
                                <div className="space-y-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-fc-grey">Risk</span>
                                        <span className="font-medium text-fc-black">{profile.risk_tolerance}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-fc-grey">Goal</span>
                                        <span className="font-medium text-fc-black">{profile.investment_goal}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-fc-grey">Horizon</span>
                                        <span className="font-medium text-fc-black">{profile.investment_horizon} yrs</span>
                                    </div>
                                </div>
                            </div>

                            {hasPortfolio && (
                                <div className="border-t border-fc-border pt-4 flex flex-col items-center">
                                    <p className="text-[11px] text-fc-grey uppercase tracking-wider font-semibold mb-3 w-full text-left">Portfolio</p>
                                    <div className="relative w-full h-32 flex items-center justify-center -ml-2">
                                        <div className="absolute inset-0 z-10">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={portfolioData}
                                                        innerRadius={35}
                                                        outerRadius={55}
                                                        paddingAngle={2}
                                                        dataKey="value"
                                                        stroke="none"
                                                        isAnimationActive={false}
                                                    >
                                                        {portfolioData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS] || "#cccccc"} />
                                                        ))}
                                                    </Pie>
                                                    <RechartsTooltip
                                                        formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
                                                        contentStyle={{ borderRadius: '8px', fontSize: '11px', padding: '6px 10px', border: '1px solid #e5e5e5', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}
                                                        itemStyle={{ color: '#1B1B1B', fontWeight: 600 }}
                                                        isAnimationActive={false}
                                                        wrapperStyle={{ zIndex: 100 }}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                        {/* Center Text with lower z-index */}
                                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-[2px] ml-2 z-0">
                                            <span className="text-[9px] text-fc-grey font-medium uppercase leading-tight">Total</span>
                                            <span className="text-xs font-bold text-fc-black leading-tight">
                                                ₹{totalPortfolioValue > 99999 ? (totalPortfolioValue / 100000).toFixed(1) + 'L' : totalPortfolioValue.toLocaleString("en-IN")}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        )}
                    </div>

                    {/* Edit + Reset buttons */}
                    <div className="shrink-0 px-4 py-3 space-y-2">
                        <button
                            onClick={handleEditProfile}
                            className="w-full py-2 border border-fc-orange text-fc-orange font-semibold text-xs rounded-lg hover:bg-fc-ai-orange-light transition-colors"
                        >
                            {profile ? "Edit Profile" : "Add Your Details"}
                        </button>
                        <button
                            onClick={handleReset}
                            className="w-full py-2 bg-fc-orange text-white font-semibold text-xs rounded-lg hover:bg-fc-orange-hover transition-colors"
                        >
                            Reset Session
                        </button>
                    </div>
                </aside>

                {/* Main Chat Area */}
                <main className="flex-1 flex flex-col h-full">
                    {/* Mobile actions */}
                    <div className="md:hidden shrink-0 flex justify-between items-center px-4 py-2 border-b border-fc-border">
                        <button
                            onClick={handleEditProfile}
                            className="flex items-center gap-1.5 text-xs font-semibold text-fc-orange"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
                            </svg>
                            {profile ? "Edit Profile" : "Add Your Details"}
                        </button>
                        <button onClick={handleReset} className="text-xs font-medium text-fc-grey hover:text-fc-orange">
                            Reset Session
                        </button>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto px-4 py-8 md:px-6 md:py-10">
                        <div className="max-w-3xl mx-auto space-y-1">
                            {messages.map((msg) => (
                                <ChatBubble
                                    key={msg.id}
                                    content={msg.content}
                                    isUser={msg.isUser}
                                    animate={msg.animate}
                                    chart={msg.chart}
                                    onAnimationComplete={() => setFollowUpsReady(true)}
                                />
                            ))}
                            {isTyping && <TypingIndicator />}
                            <div ref={messagesEndRef} />
                        </div>
                    </div>

                    {/* Input Area - flex child, not absolute */}
                    <div className="shrink-0 bg-white px-4 py-3">
                        <div className="max-w-3xl mx-auto flex flex-col">
                            {chips.length > 0 && (
                                <div className="hidden md:flex flex-wrap gap-2 mb-3">
                                    {chips.map((prompt, idx) => (
                                        <button
                                            key={`${lastMessage?.id}-${idx}`}
                                            onClick={() => handleSend(prompt)}
                                            className="px-3 py-1.5 bg-fc-ai-bg text-fc-black text-xs rounded-full hover:bg-fc-border transition-colors whitespace-nowrap animate-[fadeInUp_0.3s_ease-out_forwards]"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div className="relative flex items-end gap-2 bg-fc-input border border-fc-border rounded-2xl p-2 focus-within:ring-2 focus-within:ring-fc-orange focus-within:border-transparent transition-all">
                                <textarea
                                    ref={textareaRef}
                                    className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 resize-none px-2 py-2 text-fc-black placeholder-fc-grey/50 max-h-32 overflow-hidden"
                                    style={{ height: "44px", minHeight: "44px" }}
                                    placeholder="Ask me anything"
                                    value={inputValue}
                                    onChange={handleInput}
                                    onKeyDown={handleKeyDown}
                                    disabled={isTyping}
                                    rows={1}
                                />
                                <button
                                    onClick={() => handleSend(inputValue)}
                                    disabled={isTyping || !inputValue.trim()}
                                    className="bg-fc-orange text-white w-10 h-10 rounded-full flex items-center justify-center shrink-0 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-fc-orange-hover transition-colors mb-1"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 -rotate-45 ml-1 mb-1">
                                        <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
                                    </svg>
                                </button>
                            </div>

                            <div className="text-center mt-2">
                                <p className="text-[10px] text-fc-grey">
                                    AI can make mistakes. FreechargeBiz provides financial education only. Please consult a registered financial advisor for investment decisions.
                                </p>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
