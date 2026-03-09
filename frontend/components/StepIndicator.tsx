export default function StepIndicator({
    currentStep,
    totalSteps = 6,
    labels = [],
}: {
    currentStep: number;
    totalSteps?: number;
    labels?: string[];
}) {
    const percentage = (currentStep / totalSteps) * 100;

    return (
        <div className="w-full mb-6">
            <div className="text-fc-grey text-xs font-medium mb-2">
                Step {currentStep} of {totalSteps}
            </div>
            <div className="h-1.5 w-full bg-fc-border rounded-full overflow-hidden">
                <div
                    className="h-full bg-fc-orange transition-all duration-300 ease-out"
                    style={{ width: `${percentage}%` }}
                />
            </div>
            {labels.length > 0 && (
                <div className="flex justify-between text-[10px] text-fc-grey mt-1.5">
                    {labels.map((label, idx) => (
                        <span
                            key={idx}
                            className={`${idx + 1 === currentStep
                                ? "text-fc-orange font-semibold"
                                : idx + 1 < currentStep
                                    ? "text-fc-black"
                                    : "text-fc-grey"
                                }`}
                        >
                            {label}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}
