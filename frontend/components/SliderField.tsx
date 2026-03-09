import React from "react";

interface SliderFieldProps {
    label: string;
    min?: number;
    max?: number;
    value: number;
    onChange: (value: number) => void;
}

export default function SliderField({
    label,
    min = 1,
    max = 30,
    value,
    onChange,
}: SliderFieldProps) {
    return (
        <div className="flex flex-col mb-4">
            <label className="text-fc-black font-semibold text-sm mb-3">{label}</label>
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full h-2 bg-fc-border rounded-lg appearance-none cursor-pointer accent-fc-orange"
            />
            <div className="flex justify-between text-xs text-fc-grey mt-1.5">
                <span>{min} year{min > 1 ? "s" : ""}</span>
                <span>{max} years</span>
            </div>
            <div className="mt-2 text-center">
                <span className="text-2xl font-bold text-fc-orange">{value}</span>
                <span className="text-fc-grey ml-1.5 text-sm">year{value !== 1 ? "s" : ""}</span>
            </div>
        </div>
    );
}
