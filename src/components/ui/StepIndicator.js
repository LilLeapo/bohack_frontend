import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const StepIndicator = ({ currentStep, totalSteps, steps }) => {
    return (_jsxs("div", { className: "mb-10", children: [_jsx("div", { className: "mb-6 flex items-center justify-center gap-2", children: Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (_jsxs("div", { className: "flex items-center", children: [_jsx("div", { className: `flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${step === currentStep
                                ? "bg-accent-purple text-white"
                                : step < currentStep
                                    ? "bg-success-green text-white"
                                    : "bg-bg-surface text-text-muted"}`, children: step < currentStep ? "✓" : step }), step < totalSteps && (_jsx("div", { className: `h-0.5 w-12 transition-colors ${step < currentStep ? "bg-success-green" : "bg-bg-surface"}` }))] }, step))) }), _jsx("div", { className: "flex justify-center gap-8 text-center", children: steps.map((label, index) => (_jsx("div", { className: `text-sm transition-colors ${index + 1 === currentStep
                        ? "font-semibold text-text-head"
                        : index + 1 < currentStep
                            ? "text-success-green"
                            : "text-text-muted"}`, children: label }, index))) })] }));
};
export default StepIndicator;
