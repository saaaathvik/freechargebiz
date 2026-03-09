"use client";

import React from "react";
import {
    LineChart, Line, XAxis, YAxis, Tooltip,
    PieChart, Pie, Cell, Legend,
    ResponsiveContainer, CartesianGrid
} from "recharts";

const COLORS = ["#FF6600", "#FF8C42", "#4287f5", "#E05500", "#8a2be2"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CompoundingChart({ chart }: { chart: any }) {
    const { monthly_investment, annual_return_percent, years } = chart;
    const monthlyRate = annual_return_percent / 100 / 12;

    const data: { year: string; value: number; invested: number }[] = [];
    let total = 0;

    for (let month = 1; month <= years * 12; month++) {
        total = (total + monthly_investment) * (1 + monthlyRate);
        if (month % 12 === 0) {
            data.push({
                year: `Year ${month / 12}`,
                value: Math.round(total),
                invested: monthly_investment * month,
            });
        }
    }

    return (
        <div className="my-4 p-4 bg-fc-input rounded-2xl border border-fc-border">
            <h4 className="text-sm font-semibold text-fc-black mb-3">
                Compounding Growth — ₹{monthly_investment.toLocaleString("en-IN")}/month @ {annual_return_percent}% p.a.
            </h4>
            <ResponsiveContainer width="100%" height={280}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                    <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="value" name="Portfolio Value" stroke="#FF6600" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="invested" name="Amount Invested" stroke="#4287f5" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function AllocationChart({ chart }: { chart: any }) {
    const data = chart.labels
        .map((label: string, i: number) => ({
            name: label,
            value: chart.values[i],
        }))
        .filter((d: { name: string; value: number }) => d.value > 0);

    return (
        <div className="my-4 p-4 bg-fc-input rounded-2xl border border-fc-border">
            <h4 className="text-sm font-semibold text-fc-black mb-3">Portfolio Allocation</h4>
            <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                    <Pie data={data} dataKey="value" nameKey="name" outerRadius={90} label={{ fontSize: 11 }}>
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {data.map((_: any, i: number) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ComparisonChart({ chart }: { chart: any }) {
    const { monthly_investment, years, options } = chart;

    const data: Record<string, string | number>[] = [];
    for (let y = 1; y <= years; y++) {
        const entry: Record<string, string | number> = { year: `Year ${y}` };
        options.forEach(({ label, annual_return_percent }: { label: string; annual_return_percent: number }) => {
            const r = annual_return_percent / 100 / 12;
            let total = 0;
            for (let m = 0; m < y * 12; m++) {
                total = (total + monthly_investment) * (1 + r);
            }
            entry[label] = Math.round(total);
        });
        data.push(entry);
    }

    return (
        <div className="my-4 p-4 bg-fc-input rounded-2xl border border-fc-border">
            <h4 className="text-sm font-semibold text-fc-black mb-3">
                Investment Comparison — ₹{monthly_investment.toLocaleString("en-IN")}/month over {years} years
            </h4>
            <ResponsiveContainer width="100%" height={280}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                    <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    {options.map(({ label }: { label: string }, i: number) => (
                        <Line key={label} type="monotone" dataKey={label}
                            stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={false} />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ChartRenderer({ chart }: { chart: any }) {
    if (!chart) return null;
    if (chart.type === "compounding") return <CompoundingChart chart={chart} />;
    if (chart.type === "allocation") return <AllocationChart chart={chart} />;
    if (chart.type === "comparison") return <ComparisonChart chart={chart} />;
    return null;
}
