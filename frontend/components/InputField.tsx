import React, { InputHTMLAttributes } from "react";

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    prefixSymbol?: string;
    error?: string;
    formatCurrency?: boolean;
}

function formatWithCommas(val: string): string {
    const num = val.replace(/,/g, "").replace(/[^0-9]/g, "");
    if (!num) return "";
    const x = num.split(".");
    let lastThree = x[0].substring(x[0].length - 3);
    const otherNumbers = x[0].substring(0, x[0].length - 3);
    if (otherNumbers !== "") {
        lastThree = "," + lastThree;
    }
    return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
}

function stripCommas(val: string): string {
    return val.replace(/,/g, "");
}

export default function InputField({
    label,
    prefixSymbol,
    error,
    className = "",
    formatCurrency = false,
    ...props
}: InputFieldProps) {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (formatCurrency) {
            const raw = stripCommas(e.target.value).replace(/[^0-9]/g, "");
            const syntheticEvent = {
                ...e,
                target: { ...e.target, value: raw },
            } as React.ChangeEvent<HTMLInputElement>;
            props.onChange?.(syntheticEvent);
        } else {
            props.onChange?.(e);
        }
    };

    const displayValue = formatCurrency && props.value
        ? formatWithCommas(String(props.value))
        : props.value;

    return (
        <div className={`flex flex-col mb-3 ${className}`}>
            <label className="text-fc-black font-semibold text-sm mb-1.5">{label}</label>
            <div className="relative">
                {prefixSymbol && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-fc-grey font-medium text-sm z-10">
                        {prefixSymbol}
                    </span>
                )}
                <input
                    {...props}
                    type={formatCurrency ? "text" : props.type}
                    inputMode={formatCurrency ? "numeric" : props.inputMode}
                    value={displayValue}
                    onChange={handleChange}
                    min={formatCurrency ? undefined : "0"}
                    onKeyDown={(e) => {
                        if (props.type === 'number' && ['-', '+', 'e', 'E'].includes(e.key)) {
                            e.preventDefault();
                        }
                        if (formatCurrency && ['-', '+', 'e', 'E', '.'].includes(e.key)) {
                            e.preventDefault();
                        }
                        if (props.onKeyDown) props.onKeyDown(e);
                    }}
                    className={`w-full bg-fc-input border ${error ? "border-red-500" : "border-fc-border"
                        } rounded-xl px-3 py-2.5 text-sm text-fc-black placeholder-fc-grey/50 focus:outline-none focus:ring-2 focus:ring-fc-orange transition-all duration-200 ${prefixSymbol ? "pl-9" : ""
                        }`}
                />
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}
