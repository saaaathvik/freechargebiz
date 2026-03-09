import React from "react";

interface Option {
    value: string;
    label: string;
    description?: string;
    icon?: string;
}

interface SelectFieldProps {
    label?: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    error?: string;
    layout?: "horizontal" | "grid";
}

export default function SelectField({
    label,
    options,
    value,
    onChange,
    error,
    layout = "horizontal",
}: SelectFieldProps) {
    return (
        <div className="flex flex-col mb-4">
            {label && <label className="text-fc-black font-semibold mb-3">{label}</label>}
            <div
                className={`${layout === "horizontal"
                    ? "flex flex-col sm:flex-row gap-3"
                    : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
                    }`}
            >
                {options.map((opt) => {
                    const isSelected = value === opt.value;
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => onChange(opt.value)}
                            className={`flex flex-col items-start px-3 py-2 border rounded-xl transition-all duration-200 text-left ${isSelected
                                ? "border-fc-orange bg-fc-ai-orange-light ring-1 ring-fc-orange"
                                : "border-fc-border bg-white hover:border-fc-grey"
                                }`}
                        >
                            <div className="flex items-center gap-2 font-medium text-fc-black text-sm">
                                {opt.icon && <span className="text-base">{opt.icon}</span>}
                                {opt.label}
                            </div>
                            {opt.description && (
                                <div className="text-[11px] text-fc-grey mt-0.5">{opt.description}</div>
                            )}
                        </button>
                    );
                })}
            </div>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>
    );
}
