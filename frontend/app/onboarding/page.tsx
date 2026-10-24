"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import StepIndicator from "@/components/StepIndicator";
import InputField from "@/components/InputField";
import SelectField from "@/components/SelectField";
import SliderField from "@/components/SliderField";
import Navbar from "@/components/Navbar";
import SkipToChatButton from "@/components/SkipToChatButton";
import { UserProfile, Portfolio } from "@/lib/types";
import { saveOnboardingData, ensureSessionId, getOnboardingData, getSessionId } from "@/lib/store";

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [noInvestments, setNoInvestments] = useState(false);
    const [profile, setProfile] = useState<{
        age: number | "";
        annual_income: number | "";
        monthly_savings: number | "";
        risk_tolerance: string;
        investment_goal: string;
        investment_horizon: number;
        knowledge_level: string;
    }>({
        age: "",
        annual_income: "",
        monthly_savings: "",
        risk_tolerance: "",
        investment_goal: "",
        investment_horizon: 10,
        knowledge_level: "",
    });
    const [portfolio, setPortfolio] = useState<{
        stocks: number | "";
        mutual_funds: number | "";
        fixed_deposits: number | "";
        cash: number | "";
        crypto: number | "";
    }>({
        stocks: "",
        mutual_funds: "",
        fixed_deposits: "",
        cash: "",
        crypto: "",
    });
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    // True when the user came back from the chat to edit their details.
    const [isEditing, setIsEditing] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);

    // Prefill from sessionStorage after mount (not in initial state) to avoid a hydration mismatch.
    useEffect(() => {
        if (!getSessionId()) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is only readable after mount
        setIsEditing(true);
        const saved = getOnboardingData();
        if (saved.profile) {
            setProfile({
                age: saved.profile.age,
                annual_income: saved.profile.annual_income,
                monthly_savings: saved.profile.monthly_savings,
                risk_tolerance: saved.profile.risk_tolerance,
                investment_goal: saved.profile.investment_goal,
                investment_horizon: saved.profile.investment_horizon,
                knowledge_level: saved.profile.knowledge_level,
            });
        }
        if (saved.portfolio) {
            setPortfolio(saved.portfolio);
            setNoInvestments(Object.values(saved.portfolio).every((v) => !Number(v)));
        }
        if (saved.profile) setStep(6);
    }, []);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [step]);

    const totalSteps = 6;

    const validateStep = () => {
        const newErrors: { [key: string]: string } = {};
        if (step === 1) {
            const age = Number(profile.age);
            const income = Number(profile.annual_income);
            const savings = Number(profile.monthly_savings);
            if (profile.age === "" || age < 13 || age > 150) newErrors.age = "Please enter a valid age (13-150).";
            if (profile.annual_income === "" || income < 0) newErrors.annual_income = "Please enter a valid income.";
            if (profile.monthly_savings === "" || savings < 0) newErrors.monthly_savings = "Please enter a valid amount.";
        } else if (step === 2) {
            if (!profile.risk_tolerance) newErrors.risk_tolerance = "Please select a risk tolerance.";
            if (!profile.investment_goal) newErrors.investment_goal = "Please select an investment goal.";
        } else if (step === 3) {
            // Horizon slider — always valid
        } else if (step === 4) {
            if (!profile.knowledge_level) newErrors.knowledge_level = "Please select a knowledge level.";
        } else if (step === 5) {
            if (!noInvestments) {
                if (Number(portfolio.stocks) < 0) newErrors.stocks = "Invalid value.";
                if (Number(portfolio.mutual_funds) < 0) newErrors.mutual_funds = "Invalid value.";
                if (Number(portfolio.fixed_deposits) < 0) newErrors.fixed_deposits = "Invalid value.";
                if (Number(portfolio.cash) < 0) newErrors.cash = "Invalid value.";
                if (Number(portfolio.crypto) < 0) newErrors.crypto = "Invalid value.";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const nextStep = () => {
        if (validateStep() && step < totalSteps) {
            setStep(step + 1);
        }
    };

    const prevStep = () => {
        if (step > 1) setStep(step - 1);
    };

    const handleNoInvestmentsToggle = () => {
        const next = !noInvestments;
        setNoInvestments(next);
        if (next) {
            setPortfolio({ stocks: 0, mutual_funds: 0, fixed_deposits: 0, cash: 0, crypto: 0 });
        } else {
            setPortfolio({ stocks: "", mutual_funds: "", fixed_deposits: "", cash: "", crypto: "" });
        }
    };

    const handleComplete = () => {
        const finalProfile: UserProfile = {
            ...profile,
            age: Number(profile.age) || 0,
            annual_income: Number(profile.annual_income) || 0,
            monthly_savings: Number(profile.monthly_savings) || 0,
            financial_concerns: ""
        };
        const finalPortfolio: Portfolio = {
            stocks: Number(portfolio.stocks) || 0,
            mutual_funds: Number(portfolio.mutual_funds) || 0,
            fixed_deposits: Number(portfolio.fixed_deposits) || 0,
            cash: Number(portfolio.cash) || 0,
            crypto: Number(portfolio.crypto) || 0,
        };
        saveOnboardingData(finalProfile, finalPortfolio);
        ensureSessionId();
        router.push("/chat");
    };

    const totalPortfolioValue = Object.values(portfolio).reduce<number>((acc, curr) => acc + (Number(curr) || 0), 0);

    const getDonutStyle = () => {
        if (totalPortfolioValue === 0) return { background: "#E5E5E5" };
        let currentAngle = 0;
        const colors = { stocks: "#FF6600", mutual_funds: "#FF8C42", fixed_deposits: "#4287f5", cash: "#E05500", crypto: "#8a2be2" };
        const gradientStops = Object.entries(portfolio).map(([key, value]) => {
            const percentage = ((Number(value) || 0) / totalPortfolioValue) * 360;
            if (percentage === 0) return null;
            const start = currentAngle;
            currentAngle += percentage;
            return `${colors[key as keyof typeof colors]} ${start}deg ${currentAngle}deg`;
        }).filter(Boolean);
        return { background: `conic-gradient(${gradientStops.join(", ")})` };
    };

    return (
        <div className="h-[100dvh] bg-white flex flex-col pt-[73px] overflow-hidden">
            <Navbar />

            {/* Progress bar - sticky below navbar */}
            <div className="relative shrink-0 bg-white py-3 px-4 max-w-2xl mx-auto w-full border-b border-fc-border/30 mt-4">
                {isEditing ? (
                    <button
                        type="button"
                        onClick={() => router.push("/chat")}
                        className="absolute right-4 top-3 text-xs text-fc-grey font-medium hover:text-fc-orange transition-colors"
                    >
                        ← Back to chat
                    </button>
                ) : (
                    <SkipToChatButton
                        label="Skip to chat →"
                        className="absolute right-4 top-3 text-xs text-fc-grey font-medium hover:text-fc-orange transition-colors"
                    />
                )}
                <StepIndicator
                    currentStep={step}
                    totalSteps={totalSteps}
                    labels={["Basics", "Style", "Horizon", "Knowledge", "Portfolio", "Review"]}
                />
            </div>

            {/* Scrollable content area */}
            <main className="flex-1 overflow-y-auto px-4">
                <div className="max-w-2xl mx-auto w-full py-6">

                    <div
                        ref={containerRef}
                        className="w-full"
                        style={{ animation: "fadeInUp 0.3s ease-out forwards" }}
                        key={step}
                    >
                        {/* Step 1: Personal Info */}
                        {step === 1 && (
                            <div className="flex flex-col animate-[fadeInUp_0.3s_ease-out_forwards]">
                                <h1 className="text-xl font-bold text-fc-black mb-1">Let&apos;s start with the basics</h1>
                                <p className="text-fc-grey text-xs mb-5">This helps us tailor everything to your situation.</p>

                                <InputField
                                    label="How old are you?"
                                    type="number"
                                    placeholder="e.g. 28"
                                    value={profile.age}
                                    onChange={(e) => setProfile({ ...profile, age: e.target.value === "" ? "" : Number(e.target.value) })}
                                    error={errors.age}
                                />
                                <InputField
                                    label="What is your annual income?"
                                    prefixSymbol="₹"
                                    placeholder="e.g. 6,00,000"
                                    value={profile.annual_income}
                                    onChange={(e) => setProfile({ ...profile, annual_income: e.target.value === "" ? "" : Number(e.target.value) })}
                                    error={errors.annual_income}
                                    formatCurrency
                                />
                                <InputField
                                    label="How much do you save per month?"
                                    prefixSymbol="₹"
                                    placeholder="e.g. 10,000"
                                    value={profile.monthly_savings}
                                    onChange={(e) => setProfile({ ...profile, monthly_savings: e.target.value === "" ? "" : Number(e.target.value) })}
                                    error={errors.monthly_savings}
                                    formatCurrency
                                />
                            </div>
                        )}

                        {/* Step 2: Risk & Goals */}
                        {step === 2 && (
                            <div className="flex flex-col animate-[fadeInUp_0.3s_ease-out_forwards]">
                                <h1 className="text-xl font-bold text-fc-black mb-1">Your investment style</h1>
                                <p className="text-fc-grey text-xs mb-5">Understanding your comfort level helps us explain the right concepts.</p>

                                <SelectField
                                    label="Risk Tolerance"
                                    value={profile.risk_tolerance}
                                    onChange={(val) => setProfile({ ...profile, risk_tolerance: val })}
                                    error={errors.risk_tolerance}
                                    layout="grid"
                                    options={[
                                        { value: "Low", label: "Low", description: "I prefer safety over returns" },
                                        { value: "Medium", label: "Medium", description: "I can handle some ups and downs" },
                                        { value: "High", label: "High", description: "I'm okay with big swings for big gains" },
                                    ]}
                                />

                                <div className="my-3"></div>

                                <SelectField
                                    label="Investment Goal"
                                    value={profile.investment_goal}
                                    onChange={(val) => setProfile({ ...profile, investment_goal: val })}
                                    error={errors.investment_goal}
                                    layout="grid"
                                    options={[
                                        { value: "Wealth Building", label: "Wealth Building" },
                                        { value: "Retirement Planning", label: "Retirement Planning" },
                                        { value: "Emergency Fund", label: "Emergency Fund" },
                                        { value: "Child Education", label: "Child Education" },
                                        { value: "Buy a Home", label: "Buy a Home" },
                                        { value: "Other", label: "Other" },
                                    ]}
                                />
                            </div>
                        )}

                        {/* Step 3: Investment Horizon */}
                        {step === 3 && (
                            <div className="flex flex-col animate-[fadeInUp_0.3s_ease-out_forwards]">
                                <h1 className="text-xl font-bold text-fc-black mb-1">How long do you plan to invest?</h1>
                                <p className="text-fc-grey text-xs mb-5">This helps us tailor explanations to your timeline.</p>

                                <SliderField
                                    label="Investment Horizon"
                                    value={profile.investment_horizon}
                                    onChange={(val) => setProfile({ ...profile, investment_horizon: val })}
                                />
                            </div>
                        )}

                        {/* Step 4: Knowledge Level */}
                        {step === 4 && (
                            <div className="flex flex-col animate-[fadeInUp_0.3s_ease-out_forwards]">
                                <h1 className="text-xl font-bold text-fc-black mb-5">How familiar are you with investing?</h1>

                                <SelectField
                                    label="Knowledge Level"
                                    value={profile.knowledge_level}
                                    onChange={(val) => setProfile({ ...profile, knowledge_level: val })}
                                    error={errors.knowledge_level}
                                    layout="grid"
                                    options={[
                                        { value: "Beginner", label: "Beginner", description: "I'm just starting out" },
                                        { value: "Intermediate", label: "Intermediate", description: "I know the basics" },
                                        { value: "Advanced", label: "Advanced", description: "I'm fairly experienced" },
                                    ]}
                                />
                            </div>
                        )}

                        {/* Step 5: Portfolio */}
                        {step === 5 && (
                            <div className="flex flex-col animate-[fadeInUp_0.3s_ease-out_forwards]">
                                <h1 className="text-xl font-bold text-fc-black mb-3">Your current investments</h1>

                                {/* No investments checkbox */}
                                <label className="flex items-center gap-3 mb-4 cursor-pointer select-none group">
                                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${noInvestments ? "bg-fc-orange border-fc-orange" : "border-fc-border group-hover:border-fc-grey"}`}>
                                        {noInvestments && (
                                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={noInvestments}
                                        onChange={handleNoInvestmentsToggle}
                                        className="sr-only"
                                    />
                                    <span className="text-sm text-fc-black font-medium">I have no investments yet</span>
                                </label>

                                {!noInvestments ? (
                                    <div className="flex flex-col md:flex-row gap-4 animate-[fadeInUp_0.2s_ease-out_forwards]">
                                        <div className="flex-1">
                                            <InputField label="Stocks" prefixSymbol="₹" value={portfolio.stocks === "" ? "" : portfolio.stocks.toString()} onChange={(e) => setPortfolio({ ...portfolio, stocks: e.target.value === "" ? "" : Number(e.target.value) })} error={errors.stocks} formatCurrency />
                                            <InputField label="Mutual Funds" prefixSymbol="₹" value={portfolio.mutual_funds === "" ? "" : portfolio.mutual_funds.toString()} onChange={(e) => setPortfolio({ ...portfolio, mutual_funds: e.target.value === "" ? "" : Number(e.target.value) })} error={errors.mutual_funds} formatCurrency />
                                            <InputField label="Fixed Deposits" prefixSymbol="₹" value={portfolio.fixed_deposits === "" ? "" : portfolio.fixed_deposits.toString()} onChange={(e) => setPortfolio({ ...portfolio, fixed_deposits: e.target.value === "" ? "" : Number(e.target.value) })} error={errors.fixed_deposits} formatCurrency />
                                            <InputField label="Cash / Savings" prefixSymbol="₹" value={portfolio.cash === "" ? "" : portfolio.cash.toString()} onChange={(e) => setPortfolio({ ...portfolio, cash: e.target.value === "" ? "" : Number(e.target.value) })} error={errors.cash} formatCurrency />
                                            <InputField label="Crypto" prefixSymbol="₹" value={portfolio.crypto === "" ? "" : portfolio.crypto.toString()} onChange={(e) => setPortfolio({ ...portfolio, crypto: e.target.value === "" ? "" : Number(e.target.value) })} error={errors.crypto} formatCurrency />
                                        </div>

                                        <div className="flex flex-col items-center justify-center flex-1 md:bg-fc-input md:rounded-2xl p-4">
                                            <h3 className="font-semibold text-fc-black text-sm mb-3">Your Portfolio</h3>
                                            <div className="relative w-32 h-32 rounded-full shadow-inner mb-3 flex items-center justify-center">
                                                <div className="absolute inset-0 rounded-full" style={getDonutStyle()}></div>
                                                <div className="absolute inset-3 bg-white md:bg-fc-input rounded-full flex flex-col items-center justify-center">
                                                    <span className="text-[9px] text-fc-grey font-medium uppercase tracking-wider">Total</span>
                                                    <span className="text-sm font-bold text-fc-black">₹{totalPortfolioValue.toLocaleString("en-IN")}</span>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap justify-center gap-2 text-[10px]">
                                                <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[#FF6600] rounded-sm"></div>Stocks</div>
                                                <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[#FF8C42] rounded-sm"></div>Funds</div>
                                                <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[#4287f5] rounded-sm"></div>FDs</div>
                                                <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[#E05500] rounded-sm"></div>Cash</div>
                                                <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[#8a2be2] rounded-sm"></div>Crypto</div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-6 text-fc-grey text-sm animate-[fadeInUp_0.2s_ease-out_forwards]">
                                        No worries! We&apos;ll help you get started on your investment journey.
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Step 6: Review */}
                        {step === 6 && (
                            <div className="flex flex-col animate-[fadeInUp_0.3s_ease-out_forwards]">
                                <h1 className="text-xl font-bold text-fc-black mb-1">Here&apos;s your profile summary</h1>
                                <p className="text-fc-grey text-xs mb-4">Everything look right? Let&apos;s begin.</p>

                                <div className="space-y-3">
                                    <div className="bg-white border text-sm border-fc-border border-t-2 border-t-fc-orange rounded-xl p-3 shadow-sm">
                                        <div className="flex justify-between items-center mb-1.5"><h3 className="font-bold text-sm text-fc-black">Personal Information</h3><button type="button" onClick={() => setStep(1)} className="text-xs font-semibold text-fc-orange hover:text-fc-orange-hover">Edit</button></div>
                                        <div className="flex justify-between py-0.5 border-b border-fc-border/50"><span className="text-fc-grey text-xs">Age</span><span className="font-medium text-fc-black text-xs">{profile.age || 0}</span></div>
                                        <div className="flex justify-between py-0.5 border-b border-fc-border/50"><span className="text-fc-grey text-xs">Annual Income</span><span className="font-medium text-fc-black text-xs">₹{Number(profile.annual_income || 0).toLocaleString("en-IN")}</span></div>
                                        <div className="flex justify-between py-0.5"><span className="text-fc-grey text-xs">Monthly Savings</span><span className="font-medium text-fc-black text-xs">₹{Number(profile.monthly_savings || 0).toLocaleString("en-IN")}</span></div>
                                    </div>

                                    <div className="bg-white border text-sm border-fc-border border-t-2 border-t-fc-orange rounded-xl p-3 shadow-sm">
                                        <div className="flex justify-between items-center mb-1.5"><h3 className="font-bold text-sm text-fc-black">Investment Style</h3><button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-fc-orange hover:text-fc-orange-hover">Edit</button></div>
                                        <div className="flex justify-between py-0.5 border-b border-fc-border/50"><span className="text-fc-grey text-xs">Risk Tolerance</span><span className="font-medium text-fc-black text-xs">{profile.risk_tolerance}</span></div>
                                        <div className="flex justify-between py-0.5 border-b border-fc-border/50"><span className="text-fc-grey text-xs">Investment Goal</span><span className="font-medium text-fc-black text-xs">{profile.investment_goal}</span></div>
                                        <div className="flex justify-between py-0.5"><span className="text-fc-grey text-xs">Horizon</span><span className="font-medium text-fc-black text-xs">{profile.investment_horizon} years</span></div>
                                    </div>

                                    <div className="bg-white border text-sm border-fc-border border-t-2 border-t-fc-orange rounded-xl p-3 shadow-sm">
                                        <div className="flex justify-between items-center mb-1.5"><h3 className="font-bold text-sm text-fc-black">Knowledge & Portfolio</h3><button type="button" onClick={() => setStep(4)} className="text-xs font-semibold text-fc-orange hover:text-fc-orange-hover">Edit</button></div>
                                        <div className="flex justify-between py-0.5 border-b border-fc-border/50"><span className="text-fc-grey text-xs">Knowledge Level</span><span className="font-medium text-fc-black text-xs">{profile.knowledge_level}</span></div>
                                        <div className="flex justify-between py-0.5"><span className="text-fc-grey text-xs">Total Portfolio</span><span className="font-bold text-fc-orange text-xs">₹{totalPortfolioValue.toLocaleString("en-IN")}</span></div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                </div>
            </main>

            {/* Fixed bottom buttons */}
            <div className="shrink-0 bg-white border-t border-fc-border/30 px-4 py-3">
                <div className="max-w-2xl mx-auto w-full flex justify-between gap-4">
                    {step > 1 ? (
                        <button
                            type="button"
                            onClick={prevStep}
                            className="px-5 py-2.5 border border-fc-border text-fc-grey font-medium text-sm rounded-full hover:bg-fc-input transition-colors w-28"
                        >
                            Back
                        </button>
                    ) : (
                        <div className="w-28"></div>
                    )}

                    {step < totalSteps ? (
                        <button
                            onClick={nextStep}
                            className="px-6 py-2.5 bg-fc-orange text-white font-bold text-sm rounded-full hover:bg-fc-orange-hover hover:scale-105 transition-all duration-200 flex-1 sm:flex-none sm:w-auto shadow-sm"
                        >
                            Continue →
                        </button>
                    ) : (
                        <button
                            onClick={handleComplete}
                            className="px-6 py-2.5 bg-fc-orange text-white font-bold text-sm rounded-full hover:bg-fc-orange-hover hover:scale-105 transition-all duration-200 flex-1 sm:flex-none sm:w-auto shadow-sm"
                        >
                            {isEditing ? "Save & Return to Chat →" : <>Let&apos;s Chat →</>}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
